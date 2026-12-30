using System.Text.Json;
using Microsoft.Extensions.Logging;
using ProLink.Application.Common;
using ProLink.Application.DTOs;
using ProLink.Application.Interfaces;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;

namespace ProLink.Application.Services;

public interface IAdminService
{
    // Templates
    Task<IReadOnlyList<AdminTemplateDto>> ListTemplatesAsync(CancellationToken ct = default);
    Task<AdminTemplateDto> CreateTemplateAsync(Guid adminId, AdminTemplateRequest request, CancellationToken ct = default);
    Task<AdminTemplateDto> UpdateTemplateAsync(Guid adminId, int id, AdminTemplateRequest request, CancellationToken ct = default);
    Task<AdminTemplateDto> ArchiveTemplateAsync(Guid adminId, int id, bool archived, CancellationToken ct = default);
    Task ReorderTemplatesAsync(Guid adminId, ReorderTemplatesRequest request, CancellationToken ct = default);
    Task<AdminTemplateDto> UploadTemplatePreviewAsync(Guid adminId, int id, Stream content, long length, CancellationToken ct = default);

    // Plans
    Task<IReadOnlyList<AdminPlanDto>> ListPlansAsync(CancellationToken ct = default);
    IReadOnlyList<FeatureOptionDto> ListFeatureOptions();
    Task<AdminPlanDto> CreatePlanAsync(Guid adminId, AdminPlanRequest request, CancellationToken ct = default);
    Task<AdminPlanDto> UpdatePlanAsync(Guid adminId, int id, AdminPlanRequest request, CancellationToken ct = default);

    // Subscriptions, users, payments
    Task<PagedResult<AdminUserDto>> ListUsersAsync(string? search, int page, int pageSize, CancellationToken ct = default);
    Task<PagedResult<AdminSubscriptionDto>> ListSubscriptionsAsync(SubscriptionStatus? status, string? view, string? search, int page, int pageSize, CancellationToken ct = default);
    Task<PagedResult<AdminPaymentDto>> ListPaymentsAsync(PaymentStatus? status, string? search, int page, int pageSize, CancellationToken ct = default);
    Task<AdminSubscriptionDto> SuspendAsync(Guid adminId, Guid subscriptionId, string reason, CancellationToken ct = default);
    Task<AdminSubscriptionDto> ReactivateAsync(Guid adminId, Guid subscriptionId, string reason, CancellationToken ct = default);

    // Analytics & audit
    Task<AdminAnalyticsDto> GetAnalyticsAsync(CancellationToken ct = default);
    Task<IReadOnlyList<AuditLogDto>> ListAuditAsync(CancellationToken ct = default);
}

/// <summary>Admin panel operations. Every write is recorded in AdminAuditLogs.</summary>
public sealed class AdminService(
    ITemplateRepository templates,
    ISubscriptionRepository subscriptions,
    IAdminRepository admin,
    IFileStorage storage,
    IUnitOfWork uow,
    TimeProvider clock,
    ILogger<AdminService> logger) : IAdminService
{
    /// <summary>Template keys the frontend knows how to render (kept in sync with frontend/src/templates/registry.ts).</summary>
    public static readonly HashSet<string> RenderableKeys =
    [
        "personal-branding", "modern-glass", "minimal", "premium-dark", "gradient-glass", "creative-portfolio",
        "corporate", "split-layout", "neon-tech", "elegant-white",
        "minimal-personal", "professional-profile", "basic-business", "social-profile", "simple-portfolio", "contact-card",
        "executive-elite", "creator-studio", "portfolio-pro", "luxury-personal",
        "signature-card", "story-profile", "boarding-pass",
        "cover-story", "vinyl", "night-sky", "travel-journal", "bento-board", "blueprint", "career-metro", "hello-chat",
        "movie-premiere", "grand-timepiece", "royal-card", "sealed-letter", "neon-nights",
        "the-summit", "player-one", "through-the-lens", "comic-hero", "art-gallery",
        "business-signature", "restaurant-pro", "corporate-enterprise", "living-skyline",
        "morning-bakery", "lookbook", "jewel-vault", "mirror-salon", "fresh-market", "care-clinic", "power-gym", "dream-home",
        "silver-cloche", "in-bloom", "slow-brew", "grand-hotel", "brass-plate",
        "open-road", "the-unboxing", "golden-invitation", "chalkboard", "still-water"
    ];

    private DateTime Now => clock.GetUtcNow().UtcDateTime;
    private static int Page(int page) => Math.Max(1, page);
    private static int Size(int size) => Math.Clamp(size, 5, 100);

    // ------------------------------------------------------------------ templates

    public async Task<IReadOnlyList<AdminTemplateDto>> ListTemplatesAsync(CancellationToken ct = default)
    {
        var usage = await templates.CountUsageAsync(ct);
        var businessUsage = await templates.CountBusinessUsageAsync(ct);
        return (await templates.ListAllAsync(ct)).Select(t => ToDto(t, usage, businessUsage)).ToList();
    }

    public async Task<AdminTemplateDto> CreateTemplateAsync(Guid adminId, AdminTemplateRequest request, CancellationToken ct = default)
    {
        if (await templates.GetByKeyAsync(request.Key, ct) is not null)
            throw new ConflictException($"A template with key \"{request.Key}\" already exists.");
        var template = new ProfileTemplate { Key = request.Key };
        Apply(template, request);
        templates.Add(template);
        Audit(adminId, "template.create", "Template", request.Key, request);
        await uow.SaveChangesAsync(ct);
        return await ReloadAsync(template.Id, ct);
    }

    public async Task<AdminTemplateDto> UpdateTemplateAsync(Guid adminId, int id, AdminTemplateRequest request, CancellationToken ct = default)
    {
        var template = await templates.GetByIdAsync(id, ct) ?? throw new NotFoundException("Template not found.");
        // The key is referenced by the renderer and by profiles; it can't change once created.
        if (!string.Equals(template.Key, request.Key, StringComparison.Ordinal))
            throw new BusinessValidationException("A template's key can't be changed.");
        Apply(template, request);
        Audit(adminId, "template.update", "Template", id.ToString(), request);
        await uow.SaveChangesAsync(ct);
        return await ReloadAsync(id, ct);
    }

    public async Task<AdminTemplateDto> ArchiveTemplateAsync(Guid adminId, int id, bool archived, CancellationToken ct = default)
    {
        var template = await templates.GetByIdAsync(id, ct) ?? throw new NotFoundException("Template not found.");
        // Archive instead of delete: profiles that already use the template keep rendering.
        template.ArchivedAt = archived ? Now : null;
        if (archived) template.IsActive = false;
        Audit(adminId, archived ? "template.archive" : "template.restore", "Template", id.ToString(), null);
        await uow.SaveChangesAsync(ct);
        return await ReloadAsync(id, ct);
    }

    public async Task ReorderTemplatesAsync(Guid adminId, ReorderTemplatesRequest request, CancellationToken ct = default)
    {
        var all = await templates.ListAllAsync(ct);
        var order = request.TemplateIds.Distinct().ToList();
        if (order.Any(id => all.All(t => t.Id != id))) throw new BusinessValidationException("Unknown template in the new order.");
        for (var i = 0; i < order.Count; i++) all.First(t => t.Id == order[i]).SortOrder = i + 1;
        // Templates not mentioned keep their relative order after the reordered ones.
        var rest = all.Where(t => !order.Contains(t.Id)).OrderBy(t => t.SortOrder).ToList();
        for (var i = 0; i < rest.Count; i++) rest[i].SortOrder = order.Count + i + 1;
        Audit(adminId, "template.reorder", "Template", "*", order);
        await uow.SaveChangesAsync(ct);
    }

    public async Task<AdminTemplateDto> UploadTemplatePreviewAsync(Guid adminId, int id, Stream content, long length, CancellationToken ct = default)
    {
        var template = await templates.GetByIdAsync(id, ct) ?? throw new NotFoundException("Template not found.");
        if (length <= 0 || length > 4 * 1024 * 1024) throw new BusinessValidationException("Preview images must be 4 MB or smaller.");
        await using var buffer = new MemoryStream();
        await content.CopyToAsync(buffer, ct);
        var extension = ImageSignature.Detect(buffer.GetBuffer().AsSpan(0, (int)buffer.Length))
                        ?? throw new BusinessValidationException("Only JPG, PNG or WEBP images are allowed.");
        buffer.Position = 0;
        var previous = template.PreviewImageUrl;
        template.PreviewImageUrl = await storage.SaveAsync(buffer, "templates", extension, ct);
        Audit(adminId, "template.preview", "Template", id.ToString(), null);
        await uow.SaveChangesAsync(ct);
        if (previous is not null) await storage.DeleteAsync(previous, ct);
        return await ReloadAsync(id, ct);
    }

    private static void Apply(ProfileTemplate t, AdminTemplateRequest r)
    {
        if (r.Audience == "Business" && r.RequiredTier != PlanTier.Business)
            throw new BusinessValidationException("Business storefront templates require the Business tier.");
        t.Name = r.Name.Trim();
        t.Description = r.Description.Trim();
        t.Category = r.Category;
        t.Audience = r.Audience;
        t.RequiredTier = r.RequiredTier;
        t.IsPremium = r.RequiredTier > PlanTier.Free;
        t.Features = string.Join("\n", r.Features.Select(f => f.Trim()).Where(f => f.Length > 0).Take(12));
        t.PreviewImageUrl = string.IsNullOrWhiteSpace(r.PreviewImageUrl) ? null : r.PreviewImageUrl.Trim();
        t.IsActive = r.IsActive && t.ArchivedAt is null;
        t.SortOrder = r.SortOrder;
    }

    private async Task<AdminTemplateDto> ReloadAsync(int id, CancellationToken ct)
    {
        var t = await templates.GetByIdAsync(id, ct) ?? throw new NotFoundException("Template not found.");
        return ToDto(t, await templates.CountUsageAsync(ct), await templates.CountBusinessUsageAsync(ct));
    }

    private static AdminTemplateDto ToDto(ProfileTemplate t, IReadOnlyDictionary<int, int> usage, IReadOnlyDictionary<string, int> businessUsage) =>
        new(t.Id, t.Key, t.Name, t.Description, t.Category, t.Audience, TemplateAccess.RequiredTier(t),
            TemplateAccess.SplitLines(t.Features), t.PreviewImageUrl, t.IsActive, t.ArchivedAt is not null, t.SortOrder,
            usage.GetValueOrDefault(t.Id) + businessUsage.GetValueOrDefault(t.Key), RenderableKeys.Contains(t.Key));

    // ------------------------------------------------------------------ plans

    public IReadOnlyList<FeatureOptionDto> ListFeatureOptions() =>
        PlanFeatures.All.Select(kv => new FeatureOptionDto(kv.Key, kv.Value)).ToList();

    public async Task<IReadOnlyList<AdminPlanDto>> ListPlansAsync(CancellationToken ct = default)
    {
        var byPlan = await admin.ActiveSubscriptionsByPlanAsync(Now, ct);
        return (await subscriptions.ListAllPlansAsync(ct))
            .Select(p => ToDto(p, byPlan.Where(x => x.PlanName == p.Name).Sum(x => x.Count))).ToList();
    }

    public async Task<AdminPlanDto> CreatePlanAsync(Guid adminId, AdminPlanRequest request, CancellationToken ct = default)
    {
        var all = await subscriptions.ListAllPlansAsync(ct);
        if (all.Any(p => p.Code == request.Code)) throw new ConflictException($"A plan with code \"{request.Code}\" already exists.");
        var plan = new SubscriptionPlan { Code = request.Code };
        Apply(plan, request);
        subscriptions.AddPlan(plan);
        Audit(adminId, "plan.create", "Plan", request.Code, request);
        await uow.SaveChangesAsync(ct);
        return ToDto(plan, 0);
    }

    public async Task<AdminPlanDto> UpdatePlanAsync(Guid adminId, int id, AdminPlanRequest request, CancellationToken ct = default)
    {
        var plan = await subscriptions.GetPlanAsync(id, ct) ?? throw new NotFoundException("Plan not found.");
        if (!string.Equals(plan.Code, request.Code, StringComparison.Ordinal))
            throw new BusinessValidationException("A plan's code can't be changed.");
        if (plan.Code == SubscriptionService.FreePlanCode && (request.Price != 0 || !request.IsActive || request.Tier != PlanTier.Free))
            throw new BusinessValidationException("The free plan must stay free, active and on the Free tier.");
        var before = new { plan.PriceInPaise, plan.PromoPriceInPaise, plan.Tier, plan.FeatureKeys, plan.IsActive };
        Apply(plan, request);
        Audit(adminId, "plan.update", "Plan", id.ToString(), new { before, after = request });
        await uow.SaveChangesAsync(ct);
        var byPlan = await admin.ActiveSubscriptionsByPlanAsync(Now, ct);
        return ToDto(plan, byPlan.Where(x => x.PlanName == plan.Name).Sum(x => x.Count));
    }

    private static void Apply(SubscriptionPlan p, AdminPlanRequest r)
    {
        var paid = r.Price > 0;
        if (paid && r.DurationDays <= 0) throw new BusinessValidationException("Paid plans need a duration in days.");
        if (r.PromoPrice is { } promo && (promo <= 0 || promo >= r.Price))
            throw new BusinessValidationException("The promotional price must be lower than the regular price.");

        p.Name = r.Name.Trim();
        p.Description = r.Description.Trim();
        // Prices arrive as decimal rupees and are stored as exact integer paise (no floating point anywhere).
        p.PriceInPaise = ToPaise(r.Price);
        p.PromoPriceInPaise = r.PromoPrice is { } pp ? ToPaise(pp) : null;
        p.PromoLabel = string.IsNullOrWhiteSpace(r.PromoLabel) ? null : r.PromoLabel.Trim();
        p.Currency = r.Currency;
        p.BillingInterval = paid ? r.BillingInterval : BillingInterval.None;
        p.DurationDays = paid ? r.DurationDays : 0;
        p.Tier = r.Tier;
        p.AllowsPremiumTemplates = r.Tier > PlanTier.Free;
        p.MaxModes = r.MaxModes;
        p.MaxBusinesses = r.MaxBusinesses;
        p.FeatureKeys = PlanFeatures.Normalize(r.Features);
        p.Highlights = string.Join("\n", r.Highlights.Select(h => h.Trim()).Where(h => h.Length > 0));
        p.IsActive = r.IsActive;
        p.IsFeatured = r.IsFeatured;
        p.SortOrder = r.SortOrder;
    }

    private static long ToPaise(decimal rupees)
    {
        if (decimal.Round(rupees, 2) != rupees) throw new BusinessValidationException("Prices can have at most 2 decimal places.");
        return (long)(rupees * 100m);
    }

    private static AdminPlanDto ToDto(SubscriptionPlan p, int subscribers) => new(p.Id, p.Code, p.Name, p.Description,
        p.PriceInPaise / 100m, p.PromoPriceInPaise is { } promo ? promo / 100m : null, p.PromoLabel, p.Currency,
        p.BillingInterval, p.DurationDays, PlanFeatures.EffectiveTier(p.Tier, p.AllowsPremiumTemplates), p.MaxModes,
        Math.Max(1, p.MaxBusinesses), PlanFeatures.Parse(p.FeatureKeys), TemplateAccess.SplitLines(p.Highlights),
        p.IsActive, p.IsFeatured, p.SortOrder, subscribers);

    // ------------------------------------------------------------------ users / subscriptions / payments

    public async Task<PagedResult<AdminUserDto>> ListUsersAsync(string? search, int page, int pageSize, CancellationToken ct = default)
    {
        var (items, total) = await admin.ListUsersAsync(search, Page(page), Size(pageSize), Now, ct);
        return new PagedResult<AdminUserDto>(items.Select(u => new AdminUserDto(u.Id, u.Email, u.FullName, u.AccountType,
            u.Role, u.CreatedAt, u.LastLoginAt, u.PlanName, u.SubscriptionStatus, u.ExpiresAt)).ToList(), total, Page(page), Size(pageSize));
    }

    public async Task<PagedResult<AdminSubscriptionDto>> ListSubscriptionsAsync(SubscriptionStatus? status, string? view,
        string? search, int page, int pageSize, CancellationToken ct = default)
    {
        var (items, total) = await admin.ListSubscriptionsAsync(status, view, search, Page(page), Size(pageSize), Now, ct);
        return new PagedResult<AdminSubscriptionDto>(items.Select(ToDto).ToList(), total, Page(page), Size(pageSize));
    }

    public async Task<PagedResult<AdminPaymentDto>> ListPaymentsAsync(PaymentStatus? status, string? search, int page,
        int pageSize, CancellationToken ct = default)
    {
        var (items, total) = await admin.ListPaymentsAsync(status, search, Page(page), Size(pageSize), ct);
        return new PagedResult<AdminPaymentDto>(items.Select(p => new AdminPaymentDto(p.Id, p.UserId, p.UserEmail,
            p.PlanName, p.AmountInPaise, p.Currency, p.Status, p.Purpose, p.RazorpayOrderId, p.RazorpayPaymentId,
            p.ReceiptNumber, p.FailureReason, p.CreatedAt, p.PaidAt)).ToList(), total, Page(page), Size(pageSize));
    }

    public async Task<AdminSubscriptionDto> SuspendAsync(Guid adminId, Guid subscriptionId, string reason, CancellationToken ct = default)
    {
        var s = await subscriptions.GetByIdAsync(subscriptionId, ct) ?? throw new NotFoundException("Subscription not found.");
        if (s.Status != SubscriptionStatus.Active) throw new BusinessValidationException("Only active subscriptions can be suspended.");
        s.Status = SubscriptionStatus.Suspended;
        s.SuspendedAt = Now;
        s.SuspendedReason = reason.Trim();
        s.UpdatedAt = Now;
        Audit(adminId, "subscription.suspend", "Subscription", s.Id.ToString(), new { reason, s.UserId });
        await uow.SaveChangesAsync(ct);
        logger.LogWarning("Admin {AdminId} suspended subscription {SubscriptionId}", adminId, s.Id);
        return await ReloadSubscriptionAsync(s.Id, ct);
    }

    public async Task<AdminSubscriptionDto> ReactivateAsync(Guid adminId, Guid subscriptionId, string reason, CancellationToken ct = default)
    {
        var s = await subscriptions.GetByIdAsync(subscriptionId, ct) ?? throw new NotFoundException("Subscription not found.");
        if (s.Status != SubscriptionStatus.Suspended) throw new BusinessValidationException("Only suspended subscriptions can be reactivated.");
        // A period that ran out while suspended is not extended automatically.
        s.Status = s.ExpiresAt > Now ? SubscriptionStatus.Active : SubscriptionStatus.Expired;
        s.SuspendedAt = null;
        s.SuspendedReason = null;
        s.UpdatedAt = Now;
        Audit(adminId, "subscription.reactivate", "Subscription", s.Id.ToString(), new { reason, s.UserId });
        await uow.SaveChangesAsync(ct);
        logger.LogWarning("Admin {AdminId} reactivated subscription {SubscriptionId}", adminId, s.Id);
        return await ReloadSubscriptionAsync(s.Id, ct);
    }

    private async Task<AdminSubscriptionDto> ReloadSubscriptionAsync(Guid id, CancellationToken ct)
    {
        var s = await subscriptions.GetByIdAsync(id, ct) ?? throw new NotFoundException("Subscription not found.");
        return new AdminSubscriptionDto(s.Id, s.UserId, s.User?.Email ?? "", s.Plan?.Code ?? "", s.Plan?.Name ?? "",
            s.Status, s.StartsAt, s.ExpiresAt, s.CancelledAt, s.CancelReason, s.SuspendedAt, s.SuspendedReason, s.CreatedAt);
    }

    private static AdminSubscriptionDto ToDto(AdminSubscriptionRow s) => new(s.Id, s.UserId, s.UserEmail, s.PlanCode,
        s.PlanName, s.Status, s.StartsAt, s.ExpiresAt, s.CancelledAt, s.CancelReason, s.SuspendedAt, s.SuspendedReason, s.CreatedAt);

    // ------------------------------------------------------------------ analytics / audit

    public async Task<AdminAnalyticsDto> GetAnalyticsAsync(CancellationToken ct = default)
    {
        var now = Now;
        var stats = await admin.GetStatsAsync(now, ct);
        var usage = await templates.CountUsageAsync(ct);
        var businessUsage = await templates.CountBusinessUsageAsync(ct);
        var popular = (await templates.ListAllAsync(ct))
            .Select(t => new TemplateUsageDto(t.Key, t.Name, TemplateAccess.RequiredTier(t),
                usage.GetValueOrDefault(t.Id) + businessUsage.GetValueOrDefault(t.Key)))
            .OrderByDescending(t => t.Count).ThenBy(t => t.Name).ToList();
        var byPlan = (await admin.ActiveSubscriptionsByPlanAsync(now, ct)).Select(x => new NamedCountDto(x.PlanName, x.Count)).ToList();
        var revenue = (await admin.RevenueByDayAsync(now.Date.AddDays(-29), ct))
            .Select(r => new RevenuePointDto(r.Day, r.AmountInPaise, r.Count)).ToList();

        return new AdminAnalyticsDto(stats.TotalUsers, stats.PersonalUsers, stats.BusinessUsers, stats.ActiveSubscriptions,
            stats.PaidUsers, stats.TotalUsers - stats.PaidUsers, stats.RevenueInPaise, stats.RevenueLast30DaysInPaise,
            stats.FailedPaymentsLast30Days, stats.ProfileViews, stats.DirectOpens, stats.BusinessQrScans, stats.TotalProfiles,
            stats.TotalBusinesses, popular, byPlan, revenue);
    }

    public async Task<IReadOnlyList<AuditLogDto>> ListAuditAsync(CancellationToken ct = default) =>
        (await admin.ListAuditAsync(200, ct))
        .Select(a => new AuditLogDto(a.Id, a.AdminUserId, a.Action, a.EntityType, a.EntityId, a.Details, a.CreatedAt))
        .ToList();

    private void Audit(Guid adminId, string action, string entityType, string entityId, object? details)
    {
        var json = details is null ? null : JsonSerializer.Serialize(details);
        admin.AddAudit(new AdminAuditLog
        {
            AdminUserId = adminId,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            Details = json is { Length: > 2000 } ? json[..2000] : json
        });
    }
}
