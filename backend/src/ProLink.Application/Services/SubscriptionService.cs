using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using ProLink.Application.Common;
using ProLink.Application.DTOs;
using ProLink.Application.Interfaces;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;

namespace ProLink.Application.Services;

/// <summary>
/// The single place that decides what a user is entitled to, and the subscription lifecycle
/// (purchase → verify → activate → renew / upgrade / downgrade → cancel → grace → expire).
/// Payments are one-off Razorpay orders: nothing is auto-debited, so "renewal" is a new purchase that stacks.
/// </summary>
public sealed class SubscriptionService(
    ISubscriptionRepository subscriptions,
    IPaymentRepository payments,
    IUserRepository users,
    IRazorpayClient razorpay,
    IUnitOfWork uow,
    IEmailSender email,
    IOptions<RazorpayOptions> razorpayOptions,
    IOptions<SubscriptionOptions> subscriptionOptions,
    IOptions<AppOptions> appOptions,
    TimeProvider clock,
    ILogger<SubscriptionService> logger) : ISubscriptionService
{
    public const string FreePlanCode = "free";

    private DateTime Now => clock.GetUtcNow().UtcDateTime;
    private int GraceDays => Math.Max(0, subscriptionOptions.Value.GracePeriodDays);
    private DateTime GraceCutoff => Now.AddDays(-GraceDays);

    // ------------------------------------------------------------------ plans

    public async Task<IReadOnlyList<PlanDto>> ListPlansAsync(CancellationToken ct = default) =>
        (await subscriptions.ListPlansAsync(ct)).Select(ToDto).ToList();

    // ------------------------------------------------------------------ entitlements

    public async Task<EntitlementsDto> GetEntitlementsAsync(Guid userId, CancellationToken ct = default)
    {
        var entitlements = await PlanEntitlementsAsync(userId, ct);
        if (!subscriptionOptions.Value.UnlockAllFeatures) return entitlements;

        // Promotional unlock: everyone gets the best limits of any active plan. The plan name / paid status stay
        // truthful so existing subscribers still see their real subscription.
        var plans = await subscriptions.ListPlansAsync(ct);
        var maxModes = plans.Count > 0 ? Math.Max(entitlements.MaxModes, plans.Max(p => p.MaxModes)) : entitlements.MaxModes;
        var maxBusinesses = plans.Count > 0 ? Math.Max(entitlements.MaxBusinesses, plans.Max(p => p.MaxBusinesses)) : entitlements.MaxBusinesses;
        return entitlements with
        {
            MaxModes = maxModes,
            MaxBusinesses = maxBusinesses,
            AllowsPremiumTemplates = true,
            AllFeaturesUnlocked = true,
            Tier = PlanTier.Business,
            Features = PlanFeatures.All.Keys.ToList()
        };
    }

    private async Task<EntitlementsDto> PlanEntitlementsAsync(Guid userId, CancellationToken ct)
    {
        var current = await subscriptions.GetCurrentAsync(userId, Now, ct);
        if (current?.Plan is { } plan) return Entitle(plan, true, current.ExpiresAt, inGrace: false);

        // Expired recently and not cancelled: keep features for the configured grace period so the user can renew.
        var grace = GraceDays > 0 ? await subscriptions.GetInGraceAsync(userId, Now, GraceCutoff, ct) : null;
        if (grace?.Plan is { } gracePlan) return Entitle(gracePlan, true, grace.ExpiresAt, inGrace: true);

        var free = await subscriptions.GetFreePlanAsync(ct);
        return free is null
            ? new EntitlementsDto(FreePlanCode, "Free", 2, false, false, null, Features: PlanFeatures.Baseline)
            : Entitle(free, false, null, inGrace: false);
    }

    private static EntitlementsDto Entitle(SubscriptionPlan plan, bool isPaid, DateTime? expiresAt, bool inGrace)
    {
        var tier = PlanFeatures.EffectiveTier(plan.Tier, plan.AllowsPremiumTemplates);
        var features = PlanFeatures.Baseline.Union(PlanFeatures.Parse(plan.FeatureKeys)).ToList();
        return new EntitlementsDto(plan.Code, plan.Name, plan.MaxModes, tier >= PlanTier.Pro, isPaid, expiresAt,
            AllFeaturesUnlocked: false, Tier: tier, MaxBusinesses: Math.Max(1, plan.MaxBusinesses), Features: features,
            InGracePeriod: inGrace);
    }

    // ------------------------------------------------------------------ status

    public async Task<SubscriptionStatusDto> GetStatusAsync(Guid userId, CancellationToken ct = default)
    {
        var now = Now;
        var entitlements = await GetEntitlementsAsync(userId, ct);
        var active = await subscriptions.ListActiveAsync(userId, now, ct);
        var current = active.FirstOrDefault(s => s.StartsAt <= now && s.ExpiresAt > now);
        var upcoming = active.Where(s => s.StartsAt > now).OrderBy(s => s.StartsAt).FirstOrDefault();
        var grace = current is null && GraceDays > 0 ? await subscriptions.GetInGraceAsync(userId, now, GraceCutoff, ct) : null;
        var shown = current ?? grace ?? await subscriptions.GetLatestAsync(userId, ct);

        string display;
        if (current is not null) display = current.CancelledAt is null ? "Active" : "Cancelled";
        else if (grace is not null) display = "Expired";
        else
        {
            var lastPayment = await payments.GetLatestByUserAsync(userId, ct);
            var lastPaymentIsNewest = lastPayment is not null && (shown is null || lastPayment.CreatedAt > shown.UpdatedAt);
            display = shown?.Status switch
            {
                _ when lastPaymentIsNewest && lastPayment!.Status == PaymentStatus.Failed => "PaymentFailed",
                _ when lastPaymentIsNewest && lastPayment!.Status == PaymentStatus.Created
                       && lastPayment.CreatedAt > now.AddMinutes(-30) => "Pending",
                SubscriptionStatus.Suspended => "Suspended",
                SubscriptionStatus.Cancelled => "Cancelled",
                SubscriptionStatus.Expired => "Expired",
                _ => "Free"
            };
        }

        var periodEnd = active.Count > 0 ? active.Max(s => s.ExpiresAt) : shown?.ExpiresAt;
        int? daysRemaining = current?.ExpiresAt is { } exp ? Math.Max(0, (int)Math.Ceiling((exp - now).TotalDays)) : null;
        var reported = current ?? grace;
        return new SubscriptionStatusDto(entitlements, reported?.Id, reported?.Status, reported?.StartsAt,
            reported?.ExpiresAt, daysRemaining,
            DisplayStatus: display,
            CancelledAt: reported?.CancelledAt,
            RenewalDate: (current ?? grace) is null ? null : periodEnd,
            GraceEndsAt: grace?.ExpiresAt?.AddDays(GraceDays),
            UpcomingPlanName: upcoming?.Plan?.Name,
            UpcomingStartsAt: upcoming?.StartsAt);
    }

    // ------------------------------------------------------------------ checkout

    public async Task<CheckoutQuoteDto> GetQuoteAsync(Guid userId, int planId, CancellationToken ct = default)
    {
        var plan = await RequirePurchasablePlanAsync(planId, ct);
        var p = await PlanPeriodAsync(userId, plan, ct);
        var message = p.Purpose switch
        {
            "upgrade" => p.BonusDays > 0
                ? $"Your upgrade starts today. The unused part of your current plan adds {p.BonusDays} bonus day(s)."
                : "Your upgrade starts today.",
            "downgrade" => $"{plan.Name} starts when your current plan ends on {p.StartsAt:dd MMM yyyy}.",
            "renewal" => $"Renewal extends your plan to {p.ExpiresAt:dd MMM yyyy}.",
            _ => $"{plan.Name} is active immediately until {p.ExpiresAt:dd MMM yyyy}."
        };
        return new CheckoutQuoteDto(plan.Id, plan.Name, plan.ChargeInPaise, plan.Currency, p.Purpose, p.StartsAt,
            p.ExpiresAt, p.BonusDays, message);
    }

    public async Task<CreateOrderResponse> CreateOrderAsync(Guid userId, CreateOrderRequest request,
        CancellationToken ct = default)
    {
        // Nobody should pay for features that are currently free for everyone.
        if (subscriptionOptions.Value.UnlockAllFeatures)
            throw new BusinessValidationException("All features are currently free for everyone, so there's nothing to buy right now.");

        var plan = await RequirePurchasablePlanAsync(request.PlanId, ct);
        var user = await users.GetWithProfileAsync(userId, ct) ?? throw new NotFoundException("User not found.");
        var period = await PlanPeriodAsync(userId, plan, ct);

        // Amount always comes from the server-side plan, never from the client.
        var amount = plan.ChargeInPaise;
        var receipt = $"rcpt_{Guid.NewGuid():N}"[..30];
        var order = await razorpay.CreateOrderAsync(amount, plan.Currency, receipt,
            new Dictionary<string, string> { ["userId"] = userId.ToString(), ["planCode"] = plan.Code, ["purpose"] = period.Purpose }, ct);

        if (order.Amount != amount || !string.Equals(order.Currency, plan.Currency, StringComparison.OrdinalIgnoreCase))
            throw new BusinessValidationException("The payment gateway returned an unexpected amount. Please try again.");

        payments.Add(new Payment
        {
            UserId = userId,
            PlanId = plan.Id,
            RazorpayOrderId = order.Id,
            AmountInPaise = amount,
            Currency = plan.Currency,
            Status = PaymentStatus.Created,
            Purpose = period.Purpose
        });
        await uow.SaveChangesAsync(ct);

        return new CreateOrderResponse(order.Id, amount, plan.Currency, razorpay.KeyId, plan.Name,
            user.Profile?.FullName ?? user.Email, user.Email);
    }

    public async Task<SubscriptionStatusDto> VerifyPaymentAsync(Guid userId, VerifyPaymentRequest request,
        CancellationToken ct = default)
    {
        var payment = await payments.GetByOrderIdAsync(request.RazorpayOrderId, ct);
        if (payment is null || payment.UserId != userId) throw new NotFoundException("Payment order not found.");

        if (payment.Status == PaymentStatus.Captured) return await GetStatusAsync(userId, ct);

        if (!razorpay.VerifyPaymentSignature(request.RazorpayOrderId, request.RazorpayPaymentId, request.RazorpaySignature))
        {
            await MarkFailedAsync(payment, "Signature verification failed.", ct);
            throw new BusinessValidationException("Payment verification failed. If money was deducted it will be refunded automatically.");
        }

        if (razorpayOptions.Value.VerifyPaymentViaApi)
        {
            var remote = await razorpay.FetchPaymentAsync(request.RazorpayPaymentId, ct);
            if (remote is null || remote.OrderId != payment.RazorpayOrderId || remote.Amount != payment.AmountInPaise
                || !string.Equals(remote.Currency, payment.Currency, StringComparison.OrdinalIgnoreCase)
                || remote.Status is not ("captured" or "authorized"))
            {
                await MarkFailedAsync(payment, $"Gateway status mismatch ({remote?.Status ?? "not found"}).", ct);
                throw new BusinessValidationException("Payment could not be confirmed with the payment gateway.");
            }
        }

        payment.RazorpaySignature = request.RazorpaySignature;
        await ActivateAsync(payment, request.RazorpayPaymentId, ct);
        return await GetStatusAsync(userId, ct);
    }

    public async Task ReportCheckoutFailureAsync(Guid userId, string orderId, string? reason, CancellationToken ct = default)
    {
        var payment = await payments.GetByOrderIdAsync(orderId, ct);
        if (payment is null || payment.UserId != userId) throw new NotFoundException("Payment order not found.");
        // Only a still-open order can be marked failed; a captured payment is never downgraded by the browser.
        if (payment.Status != PaymentStatus.Created) return;
        var text = string.IsNullOrWhiteSpace(reason) ? "Checkout was not completed." : reason.Trim();
        await MarkFailedAsync(payment, text, ct);
    }

    // ------------------------------------------------------------------ webhooks

    public async Task HandleWebhookAsync(string payload, string signature, string? eventId, CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(signature) || !razorpay.VerifyWebhookSignature(payload, signature))
            throw new UnauthorizedAppException("Invalid webhook signature.");

        using var doc = JsonDocument.Parse(payload);
        var root = doc.RootElement;
        var eventName = root.TryGetProperty("event", out var ev) ? ev.GetString() ?? "unknown" : "unknown";

        string? paymentId = null, orderId = null, errorDescription = null;
        long amount = 0;
        string? currency = null;
        if (root.TryGetProperty("payload", out var body) && body.TryGetProperty("payment", out var paymentNode)
            && paymentNode.TryGetProperty("entity", out var entity))
        {
            paymentId = entity.TryGetProperty("id", out var i) ? i.GetString() : null;
            orderId = entity.TryGetProperty("order_id", out var o) ? o.GetString() : null;
            amount = entity.TryGetProperty("amount", out var a) && a.ValueKind == JsonValueKind.Number ? a.GetInt64() : 0;
            currency = entity.TryGetProperty("currency", out var c) ? c.GetString() : null;
            errorDescription = entity.TryGetProperty("error_description", out var e) ? e.GetString() : null;
        }

        // Razorpay retries deliveries; each event id is processed once. Without the header, the payload hash
        // identifies the delivery (retries send the identical body).
        var payloadHash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(payload))).ToLowerInvariant();
        var key = string.IsNullOrWhiteSpace(eventId) ? $"sha256:{payloadHash[..48]}" : eventId.Trim();
        var record = new PaymentWebhookEvent
        {
            EventId = key.Length > 100 ? key[..100] : key,
            EventType = eventName.Length > 60 ? eventName[..60] : eventName,
            RazorpayOrderId = orderId,
            RazorpayPaymentId = paymentId,
            PayloadHash = payloadHash,
            Outcome = "received"
        };
        if (!await payments.TryRecordWebhookAsync(record, ct))
        {
            logger.LogInformation("Duplicate webhook {EventId} ({Event}) ignored", record.EventId, eventName);
            return;
        }

        record.Outcome = await ProcessWebhookAsync(eventName, orderId, paymentId, amount, currency, errorDescription, ct);
        record.ProcessedAt = Now;
        await uow.SaveChangesAsync(ct);
    }

    private async Task<string> ProcessWebhookAsync(string eventName, string? orderId, string? paymentId, long amount,
        string? currency, string? errorDescription, CancellationToken ct)
    {
        if (orderId is null || paymentId is null) return "ignored: no payment entity";

        var payment = await payments.GetByOrderIdAsync(orderId, ct);
        if (payment is null)
        {
            logger.LogWarning("Webhook {Event} for unknown order {OrderId}", eventName, orderId);
            return "ignored: unknown order";
        }

        switch (eventName)
        {
            case "payment.captured" or "order.paid":
                if (payment.Status == PaymentStatus.Captured) return "ignored: already captured";
                if (amount != payment.AmountInPaise
                    || (currency is not null && !string.Equals(currency, payment.Currency, StringComparison.OrdinalIgnoreCase)))
                {
                    logger.LogWarning("Webhook amount/currency mismatch for order {OrderId}", orderId);
                    return "rejected: amount mismatch";
                }
                await ActivateAsync(payment, paymentId, ct);
                return "activated";
            case "payment.failed":
                if (payment.Status != PaymentStatus.Created) return "ignored: not pending";
                payment.RazorpayPaymentId = paymentId;
                await MarkFailedAsync(payment, errorDescription ?? "Payment failed", ct);
                return "marked failed";
            default:
                return "ignored: event not handled";
        }
    }

    // ------------------------------------------------------------------ history / cancel

    public async Task<IReadOnlyList<PaymentDto>> GetPaymentHistoryAsync(Guid userId, CancellationToken ct = default) =>
        (await payments.ListByUserAsync(userId, ct))
        .Select(p => new PaymentDto(p.Id, p.Plan?.Name ?? "Plan", p.AmountInPaise, p.Currency, p.Status,
            p.RazorpayOrderId, p.RazorpayPaymentId, p.CreatedAt, p.PaidAt, p.Purpose, p.ReceiptNumber,
            p.Status == PaymentStatus.Failed ? p.FailureReason : null,
            p.Subscription?.StartsAt, p.Subscription?.ExpiresAt))
        .ToList();

    public async Task<SubscriptionStatusDto> CancelAsync(Guid userId, CancelSubscriptionRequest request,
        CancellationToken ct = default)
    {
        var now = Now;
        var active = await subscriptions.ListActiveAsync(userId, now, ct);
        if (active.Count == 0) throw new BusinessValidationException("You don't have an active paid plan to cancel.");
        if (active.All(s => s.CancelledAt is not null)) return await GetStatusAsync(userId, ct);

        var reason = string.IsNullOrWhiteSpace(request.Reason) ? null : request.Reason.Trim();
        foreach (var s in active.Where(s => s.CancelledAt is null))
        {
            s.CancelledAt = now;
            s.CancelReason = reason;
            s.UpdatedAt = now;
            // Queued periods (paid renewals / downgrades) that have not started are cancelled outright.
            if (s.StartsAt > now) s.Status = SubscriptionStatus.Cancelled;
        }
        await uow.SaveChangesAsync(ct);
        logger.LogInformation("User {UserId} cancelled their subscription", userId);
        return await GetStatusAsync(userId, ct);
    }

    // ------------------------------------------------------------------ background

    public async Task<int> ExpireDueSubscriptionsAsync(CancellationToken ct = default)
    {
        var now = Now;
        var due = await subscriptions.ListDueForExpiryAsync(now, GraceCutoff, ct);
        foreach (var s in due)
        {
            s.Status = s.CancelledAt is null ? SubscriptionStatus.Expired : SubscriptionStatus.Cancelled;
            s.UpdatedAt = now;
        }
        if (due.Count > 0) await uow.SaveChangesAsync(ct);

        await SendRenewalRemindersAsync(now, ct);
        return due.Count;
    }

    private async Task SendRenewalRemindersAsync(DateTime now, CancellationToken ct)
    {
        var days = subscriptionOptions.Value.RenewalReminderDays;
        if (days <= 0) return;
        var expiring = await subscriptions.ListExpiringBetweenAsync(now, now.AddDays(days), ct);
        foreach (var s in expiring.Where(s => s.ReminderSentAt is null && s.CancelledAt is null))
        {
            // Skip if a renewal is already queued after this period.
            var active = await subscriptions.ListActiveAsync(s.UserId, now, ct);
            if (active.Any(a => a.Id != s.Id && a.StartsAt >= s.ExpiresAt)) { s.ReminderSentAt = now; continue; }

            var user = await users.GetByIdAsync(s.UserId, ct);
            if (user is null) continue;
            await TrySendAsync(user.Email, $"Your {appOptions.Value.BrandName} {s.Plan?.Name} plan ends soon",
                $"<p>Your <b>{s.Plan?.Name}</b> plan ends on <b>{s.ExpiresAt:dd MMM yyyy}</b>.</p>" +
                $"<p>Renew from <a href=\"{appOptions.Value.FrontendBaseUrl}/dashboard/subscription\">your subscription page</a> to keep premium templates and features.</p>", ct);
            s.ReminderSentAt = now;
        }
        await uow.SaveChangesAsync(ct);
    }

    // ------------------------------------------------------------------ internals

    private sealed record Period(string Purpose, DateTime StartsAt, DateTime ExpiresAt, int BonusDays, Subscription? Replaces);

    private async Task<SubscriptionPlan> RequirePurchasablePlanAsync(int planId, CancellationToken ct)
    {
        var plan = await subscriptions.GetPlanAsync(planId, ct);
        if (plan is null || !plan.IsActive) throw new NotFoundException("Plan not found.");
        if (plan.ChargeInPaise <= 0 || plan.DurationDays <= 0)
            throw new BusinessValidationException("The free plan does not require payment.");
        return plan;
    }

    /// <summary>Decides how a purchase of <paramref name="plan"/> fits with what the user already has.</summary>
    private async Task<Period> PlanPeriodAsync(Guid userId, SubscriptionPlan plan, CancellationToken ct)
    {
        var now = Now;
        var active = await subscriptions.ListActiveAsync(userId, now, ct);
        var current = active.FirstOrDefault(s => s.StartsAt <= now && s.ExpiresAt > now && s.Plan is not null);
        var newTier = PlanFeatures.EffectiveTier(plan.Tier, plan.AllowsPremiumTemplates);

        if (current?.Plan is null)
        {
            var grace = GraceDays > 0 ? await subscriptions.GetInGraceAsync(userId, now, GraceCutoff, ct) : null;
            return new Period(grace is null ? "new" : "renewal", now, now.AddDays(plan.DurationDays), 0, null);
        }

        var currentTier = PlanFeatures.EffectiveTier(current.Plan.Tier, current.Plan.AllowsPremiumTemplates);
        var lastEnd = active.Max(s => s.ExpiresAt) ?? now;

        if (newTier > currentTier)
        {
            // Upgrade starts now. The unused value of the current period is credited as extra days of the new plan.
            var periodSeconds = Math.Max(1, (current.ExpiresAt!.Value - current.StartsAt!.Value).TotalSeconds);
            var remainingSeconds = Math.Max(0, (current.ExpiresAt.Value - now).TotalSeconds);
            var remainingValue = current.Plan.ChargeInPaise * remainingSeconds / periodSeconds;
            var newDaily = (double)plan.ChargeInPaise / plan.DurationDays;
            var bonus = newDaily > 0 ? (int)Math.Floor(remainingValue / newDaily) : 0;
            bonus = Math.Clamp(bonus, 0, 3650);
            return new Period("upgrade", now, now.AddDays(plan.DurationDays + bonus), bonus, current);
        }

        // Same tier extends; lower tier is scheduled after everything already paid for.
        var purpose = newTier == currentTier ? "renewal" : "downgrade";
        var start = lastEnd > now ? lastEnd : now;
        return new Period(purpose, start, start.AddDays(plan.DurationDays), 0, null);
    }

    private async Task ActivateAsync(Payment payment, string paymentId, CancellationToken ct)
    {
        // Idempotent: a captured payment never creates a second subscription (verify + webhook may both arrive).
        if (payment.Status == PaymentStatus.Captured) return;

        var plan = payment.Plan ?? await subscriptions.GetPlanAsync(payment.PlanId, ct)
                   ?? throw new NotFoundException("Plan not found.");
        var now = Now;
        // Recomputed at activation time (the user may have bought something else since the order was created).
        var period = await PlanPeriodAsync(payment.UserId, plan, ct);

        var subscription = new Subscription
        {
            UserId = payment.UserId,
            PlanId = plan.Id,
            Status = SubscriptionStatus.Active,
            StartsAt = period.StartsAt,
            ExpiresAt = period.ExpiresAt,
            ReplacesSubscriptionId = period.Replaces?.Id
        };
        subscriptions.Add(subscription);

        if (period.Replaces is { } replaced)
        {
            replaced.Status = SubscriptionStatus.Cancelled;
            replaced.CancelledAt = now;
            replaced.CancelReason = $"Upgraded to {plan.Name}";
            replaced.ExpiresAt = now;
            replaced.UpdatedAt = now;
        }

        payment.RazorpayPaymentId = paymentId;
        payment.Status = PaymentStatus.Captured;
        payment.PaidAt = now;
        payment.FailureReason = null;
        payment.Purpose = period.Purpose;
        payment.SubscriptionId = subscription.Id;
        payment.ReceiptNumber ??= $"QR-{now:yyyy}-{payment.Id.ToString("N")[..8].ToUpperInvariant()}";
        payment.UpdatedAt = now;
        await uow.SaveChangesAsync(ct);

        logger.LogInformation("Activated {Plan} ({Purpose}) for user {UserId} until {ExpiresAt}", plan.Code, period.Purpose,
            payment.UserId, subscription.ExpiresAt);

        var user = payment.User ?? await users.GetByIdAsync(payment.UserId, ct);
        if (user is not null)
            await TrySendAsync(user.Email, $"Your {appOptions.Value.BrandName} {plan.Name} plan is active",
                $"<p>Thank you! Your payment of <b>{payment.Currency} {payment.AmountInPaise / 100m:0.00}</b> was received.</p>" +
                $"<p>Plan: <b>{plan.Name}</b><br/>Valid until: <b>{subscription.ExpiresAt:dd MMM yyyy}</b><br/>Receipt: {payment.ReceiptNumber}</p>", ct);
    }

    private async Task MarkFailedAsync(Payment payment, string reason, CancellationToken ct)
    {
        payment.Status = PaymentStatus.Failed;
        payment.FailureReason = reason.Length > 500 ? reason[..500] : reason;
        payment.UpdatedAt = Now;
        await uow.SaveChangesAsync(ct);
    }

    /// <summary>Notification e-mails never break the payment flow.</summary>
    private async Task TrySendAsync(string to, string subject, string html, CancellationToken ct)
    {
        try { await email.SendAsync(to, subject, html, ct); }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogWarning(ex, "Subscription e-mail to {Email} failed", to);
        }
    }

    public static PlanDto ToDto(SubscriptionPlan p) => new(p.Id, p.Code, p.Name, p.Description, p.PriceInPaise,
        p.Currency, p.DurationDays, p.MaxModes, p.AllowsPremiumTemplates,
        PlanFeatures.EffectiveTier(p.Tier, p.AllowsPremiumTemplates), p.BillingInterval, Math.Max(1, p.MaxBusinesses),
        PlanFeatures.Baseline.Union(PlanFeatures.Parse(p.FeatureKeys)).ToList(),
        p.Highlights.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries),
        p.PromoPriceInPaise, p.PromoLabel, p.IsFeatured, p.ChargeInPaise);
}
