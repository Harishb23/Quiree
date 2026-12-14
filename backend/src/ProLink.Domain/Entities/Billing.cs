using ProLink.Domain.Common;
using ProLink.Domain.Enums;

namespace ProLink.Domain.Entities;

public class SubscriptionPlan
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    /// <summary>Price in the smallest currency unit (paise).</summary>
    public long PriceInPaise { get; set; }
    public string Currency { get; set; } = "INR";
    /// <summary>0 means the plan never expires (free plan).</summary>
    public int DurationDays { get; set; }
    public int MaxModes { get; set; }
    /// <summary>Kept for backward compatibility; true for every plan whose tier is Pro or higher.</summary>
    public bool AllowsPremiumTemplates { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }

    /// <summary>Templates and features are unlocked by tier (Free &lt; Pro &lt; Business).</summary>
    public PlanTier Tier { get; set; } = PlanTier.Free;
    public BillingInterval BillingInterval { get; set; } = BillingInterval.None;
    /// <summary>How many business profiles a business account on this plan may own.</summary>
    public int MaxBusinesses { get; set; } = 1;
    /// <summary>Comma-separated feature keys (see PlanFeatures in the application layer), editable by admins.</summary>
    public string FeatureKeys { get; set; } = string.Empty;
    /// <summary>Newline-separated marketing bullets shown on the pricing page.</summary>
    public string Highlights { get; set; } = string.Empty;
    /// <summary>Optional promotional price (paise). When set it is what the customer is charged.</summary>
    public long? PromoPriceInPaise { get; set; }
    public string? PromoLabel { get; set; }
    /// <summary>Highlighted as "Most popular" on the pricing page.</summary>
    public bool IsFeatured { get; set; }

    /// <summary>The amount actually charged (promotional price when configured).</summary>
    public long ChargeInPaise => PromoPriceInPaise is > 0 ? PromoPriceInPaise.Value : PriceInPaise;
}

public class Subscription : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public int PlanId { get; set; }
    public SubscriptionPlan? Plan { get; set; }
    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Pending;
    public DateTime? StartsAt { get; set; }
    public DateTime? ExpiresAt { get; set; }

    /// <summary>
    /// Set when the user cancels. Payments are one-off orders (no auto-debit), so a cancelled subscription keeps its
    /// benefits until ExpiresAt and is simply not renewed.
    /// </summary>
    public DateTime? CancelledAt { get; set; }
    public string? CancelReason { get; set; }
    public DateTime? SuspendedAt { get; set; }
    public string? SuspendedReason { get; set; }
    /// <summary>The subscription this one replaced (upgrade) — its remaining value was credited as extra days.</summary>
    public Guid? ReplacesSubscriptionId { get; set; }
    /// <summary>When the "expires soon" reminder e-mail was sent (prevents duplicates).</summary>
    public DateTime? ReminderSentAt { get; set; }
}

public class Payment : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public int PlanId { get; set; }
    public SubscriptionPlan? Plan { get; set; }
    public Guid? SubscriptionId { get; set; }
    public Subscription? Subscription { get; set; }

    public string RazorpayOrderId { get; set; } = string.Empty;
    public string? RazorpayPaymentId { get; set; }
    public string? RazorpaySignature { get; set; }
    public long AmountInPaise { get; set; }
    public string Currency { get; set; } = "INR";
    public PaymentStatus Status { get; set; } = PaymentStatus.Created;
    public string? FailureReason { get; set; }
    public DateTime? PaidAt { get; set; }

    /// <summary>new | renewal | upgrade | downgrade — decided by the server when the order is created.</summary>
    public string Purpose { get; set; } = "new";
    /// <summary>Human-readable receipt number shown on invoices (e.g. QR-2026-000123).</summary>
    public string? ReceiptNumber { get; set; }
}

public class Enquiry : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public EnquiryStatus Status { get; set; } = EnquiryStatus.New;
}

/// <summary>
/// Every Razorpay webhook delivery we accepted, keyed by Razorpay's event id (X-Razorpay-Event-Id).
/// Lets us process each event exactly once even though Razorpay retries deliveries.
/// </summary>
public class PaymentWebhookEvent : BaseEntity
{
    public string EventId { get; set; } = string.Empty;
    public string EventType { get; set; } = string.Empty;
    public string? RazorpayOrderId { get; set; }
    public string? RazorpayPaymentId { get; set; }
    /// <summary>SHA-256 of the raw payload (the payload itself may contain customer data, so it is not stored).</summary>
    public string PayloadHash { get; set; } = string.Empty;
    public string Outcome { get; set; } = string.Empty;
    public DateTime? ProcessedAt { get; set; }
}

/// <summary>Who changed what in the admin panel.</summary>
public class AdminAuditLog : BaseEntity
{
    public Guid AdminUserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public string? Details { get; set; }
}
