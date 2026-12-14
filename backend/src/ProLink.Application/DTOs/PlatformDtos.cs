using System.ComponentModel.DataAnnotations;
using ProLink.Application.Common;
using ProLink.Domain.Enums;

namespace ProLink.Application.DTOs;

// ---------- Appearance (template-independent customisation, shared by every template) ----------

/// <summary>Accepts empty values, our own uploads (/uploads/...) or absolute http/https URLs.</summary>
[AttributeUsage(AttributeTargets.Property)]
public sealed class SafeMediaUrlAttribute : ValidationAttribute
{
    public SafeMediaUrlAttribute() : base("{0} must be an uploaded image or a valid http/https URL.") { }

    public override bool IsValid(object? value) =>
        value is null || value is string s && (string.IsNullOrWhiteSpace(s)
            || (s.StartsWith("/uploads/", StringComparison.Ordinal) && !s.Contains("..", StringComparison.Ordinal))
            || UrlRules.IsSafeHttpUrl(s));
}

public sealed class ModeAppearanceDto
{
    public static readonly string[] Fonts = ["inter", "jakarta", "playfair", "cormorant", "space-grotesk", "mono"];
    public static readonly string[] ButtonStyles = ["rounded", "pill", "square", "outline"];
    public static readonly string[] SectionKeys =
        ["about", "contact", "social", "skills", "experience", "education", "projects", "achievements",
         "certifications", "services", "custom", "video", "qr"];

    // Basic (every plan)
    [StringLength(500), SafeMediaUrl] public string? CoverImageUrl { get; set; }
    [MaxLength(13)] public List<string> HiddenSections { get; set; } = [];

    // Advanced (advanced_customization)
    [RegularExpression("^#[0-9A-Fa-f]{6}$", ErrorMessage = "Use a hex colour like #6D4AFF.")] public string? PrimaryColor { get; set; }
    [RegularExpression("^#[0-9A-Fa-f]{6}$", ErrorMessage = "Use a hex colour like #F5B700.")] public string? SecondaryColor { get; set; }
    [StringLength(20)] public string? FontFamily { get; set; }
    [StringLength(20)] public string? ButtonStyle { get; set; }
    [StringLength(500), SafeMediaUrl] public string? BackgroundImageUrl { get; set; }

    // Video (video_profile)
    [StringLength(500), SafeUrl] public string? VideoUrl { get; set; }

    public bool UsesAdvanced => PrimaryColor is not null || SecondaryColor is not null || FontFamily is not null
                                || ButtonStyle is not null || BackgroundImageUrl is not null;
}

public sealed class UpdateAppearanceRequest
{
    [Required] public ModeAppearanceDto Appearance { get; set; } = new();
}

public sealed record MediaUploadResultDto(string Url);

// ---------- Profile analytics ----------

public sealed class RecordProfileEventRequest
{
    [EnumDataType(typeof(ProfileEventType))]
    public ProfileEventType Type { get; set; }
    public Guid? ModeId { get; set; }
    /// <summary>"phone", "email", "whatsapp", a social platform name, …</summary>
    [StringLength(40)] public string? Detail { get; set; }
    /// <summary>True when the page was opened without a referrer (QR scan, typed link, app).</summary>
    public bool Direct { get; set; }
}

public sealed record AnalyticsPointDto(DateOnly Day, int Views, int DirectOpens, int ContactClicks, int Saves);

public sealed record ProfileAnalyticsDto(
    bool Enabled,
    int Days,
    int Views,
    int DirectOpens,
    int ContactClicks,
    int ContactSaves,
    int Shares,
    int TotalViewsAllTime,
    IReadOnlyList<AnalyticsPointDto> Series,
    IReadOnlyList<KeyValuePair<string, int>> TopChannels);

// ---------- Admin ----------

public sealed class AdminTemplateRequest
{
    [Required, RegularExpression("^[a-z0-9]+(-[a-z0-9]+)*$", ErrorMessage = "Key must be lowercase letters, digits and dashes."), StringLength(50, MinimumLength = 2)]
    public string Key { get; set; } = string.Empty;
    [Required, StringLength(80, MinimumLength = 2)] public string Name { get; set; } = string.Empty;
    [StringLength(300)] public string Description { get; set; } = string.Empty;
    [Required, RegularExpression("^(personal|professional|business|portfolio|restaurant|creator|corporate)$", ErrorMessage = "Unknown category.")]
    public string Category { get; set; } = "personal";
    [Required, RegularExpression("^(Personal|Business)$")] public string Audience { get; set; } = "Personal";
    [EnumDataType(typeof(PlanTier))] public PlanTier RequiredTier { get; set; } = PlanTier.Free;
    [MaxLength(12)] public List<string> Features { get; set; } = [];
    [StringLength(500), SafeMediaUrl] public string? PreviewImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
    [Range(0, 10000)] public int SortOrder { get; set; }
}

public sealed record AdminTemplateDto(int Id, string Key, string Name, string Description, string Category,
    string Audience, PlanTier RequiredTier, IReadOnlyList<string> Features, string? PreviewImageUrl, bool IsActive,
    bool IsArchived, int SortOrder, int UsageCount, bool HasRenderer);

public sealed class ReorderTemplatesRequest
{
    [Required, MaxLength(200)] public List<int> TemplateIds { get; set; } = [];
}

public sealed class AdminPlanRequest
{
    [Required, RegularExpression("^[a-z0-9]+(-[a-z0-9]+)*$"), StringLength(40, MinimumLength = 2)] public string Code { get; set; } = string.Empty;
    [Required, StringLength(80, MinimumLength = 2)] public string Name { get; set; } = string.Empty;
    [StringLength(300)] public string Description { get; set; } = string.Empty;
    /// <summary>Price in rupees (decimal, up to 2 places). Stored as exact paise.</summary>
    [Range(typeof(decimal), "0", "1000000")] public decimal Price { get; set; }
    [Range(typeof(decimal), "0", "1000000")] public decimal? PromoPrice { get; set; }
    [StringLength(60)] public string? PromoLabel { get; set; }
    [Required, RegularExpression("^[A-Z]{3}$")] public string Currency { get; set; } = "INR";
    [EnumDataType(typeof(BillingInterval))] public BillingInterval BillingInterval { get; set; } = BillingInterval.Monthly;
    [Range(0, 3650)] public int DurationDays { get; set; } = 30;
    [EnumDataType(typeof(PlanTier))] public PlanTier Tier { get; set; } = PlanTier.Pro;
    [Range(1, 100)] public int MaxModes { get; set; } = 2;
    [Range(1, 100)] public int MaxBusinesses { get; set; } = 1;
    [MaxLength(20)] public List<string> Features { get; set; } = [];
    [MaxLength(12)] public List<string> Highlights { get; set; } = [];
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; }
    [Range(0, 10000)] public int SortOrder { get; set; }
}

public sealed record AdminPlanDto(int Id, string Code, string Name, string Description, decimal Price, decimal? PromoPrice,
    string? PromoLabel, string Currency, BillingInterval BillingInterval, int DurationDays, PlanTier Tier, int MaxModes,
    int MaxBusinesses, IReadOnlyList<string> Features, IReadOnlyList<string> Highlights, bool IsActive, bool IsFeatured,
    int SortOrder, int ActiveSubscribers);

public sealed record FeatureOptionDto(string Key, string Label);

public sealed class AdminSubscriptionActionRequest
{
    [Required, StringLength(500, MinimumLength = 3)] public string Reason { get; set; } = string.Empty;
}

public sealed record AdminUserDto(Guid Id, string Email, string FullName, AccountType AccountType, UserRole Role,
    DateTime CreatedAt, DateTime? LastLoginAt, string? PlanName, SubscriptionStatus? SubscriptionStatus, DateTime? ExpiresAt);

public sealed record AdminSubscriptionDto(Guid Id, Guid UserId, string UserEmail, string PlanCode, string PlanName,
    SubscriptionStatus Status, DateTime? StartsAt, DateTime? ExpiresAt, DateTime? CancelledAt, string? CancelReason,
    DateTime? SuspendedAt, string? SuspendedReason, DateTime CreatedAt);

public sealed record AdminPaymentDto(Guid Id, Guid UserId, string UserEmail, string PlanName, long AmountInPaise,
    string Currency, PaymentStatus Status, string Purpose, string RazorpayOrderId, string? RazorpayPaymentId,
    string? ReceiptNumber, string? FailureReason, DateTime CreatedAt, DateTime? PaidAt);

public sealed record TemplateUsageDto(string Key, string Name, PlanTier RequiredTier, int Count);
public sealed record NamedCountDto(string Name, int Count);
public sealed record RevenuePointDto(DateOnly Day, long AmountInPaise, int Payments);

public sealed record AdminAnalyticsDto(
    int TotalUsers,
    int PersonalUsers,
    int BusinessUsers,
    int ActiveSubscriptions,
    int PremiumUsers,
    int FreeUsers,
    long RevenueInPaise,
    long RevenueLast30DaysInPaise,
    int FailedPaymentsLast30Days,
    int ProfileViews,
    int ProfileDirectOpens,
    int BusinessQrScans,
    int TotalProfiles,
    int TotalBusinesses,
    IReadOnlyList<TemplateUsageDto> PopularTemplates,
    IReadOnlyList<NamedCountDto> SubscriptionsByPlan,
    IReadOnlyList<RevenuePointDto> Revenue);

public sealed record AuditLogDto(Guid Id, Guid AdminUserId, string Action, string EntityType, string EntityId, string? Details, DateTime CreatedAt);
