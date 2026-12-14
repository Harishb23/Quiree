using ProLink.Domain.Enums;

namespace ProLink.Application.Common;

/// <summary>
/// Feature keys a subscription plan can grant (stored in SubscriptionPlans.FeatureKeys, editable by admins).
/// The backend checks these keys — the frontend only uses them to decide what to show.
/// </summary>
public static class PlanFeatures
{
    public const string BasicCustomization = "basic_customization";
    public const string BasicQr = "basic_qr";
    public const string VCard = "vcard";
    public const string AdvancedCustomization = "advanced_customization";
    public const string VideoProfile = "video_profile";
    public const string PremiumQr = "premium_qr";
    public const string ProfileAnalytics = "profile_analytics";
    public const string PremiumThemes = "premium_themes";
    public const string BusinessTemplates = "business_templates";
    public const string BusinessShowcase = "business_showcase";
    public const string BusinessAnalytics = "business_analytics";
    public const string MultipleBusinesses = "multiple_businesses";
    public const string TeamProfiles = "team_profiles";

    /// <summary>Everyone gets these, whatever the plan says.</summary>
    public static readonly string[] Baseline = [BasicCustomization, BasicQr, VCard];

    public static readonly IReadOnlyDictionary<string, string> All = new Dictionary<string, string>
    {
        [BasicCustomization] = "Basic profile customization",
        [BasicQr] = "Basic QR code",
        [VCard] = "Contact download (vCard)",
        [AdvancedCustomization] = "Custom colours, fonts & button styles",
        [VideoProfile] = "Video profile",
        [PremiumQr] = "Premium QR design",
        [ProfileAnalytics] = "Profile analytics",
        [PremiumThemes] = "Premium themes",
        [BusinessTemplates] = "Business templates",
        [BusinessShowcase] = "Products & services showcase",
        [BusinessAnalytics] = "Business analytics",
        [MultipleBusinesses] = "Multiple business profiles",
        [TeamProfiles] = "Team capabilities",
    };

    public static IReadOnlyList<string> Parse(string? csv) =>
        (csv ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
        .Where(All.ContainsKey).Distinct().ToList();

    /// <summary>Normalises and validates admin input; unknown keys are rejected rather than silently dropped.</summary>
    public static string Normalize(IEnumerable<string> keys)
    {
        var list = keys.Select(k => k.Trim().ToLowerInvariant()).Where(k => k.Length > 0).Distinct().ToList();
        var unknown = list.Where(k => !All.ContainsKey(k)).ToList();
        if (unknown.Count > 0) throw new BusinessValidationException($"Unknown feature key(s): {string.Join(", ", unknown)}.");
        return string.Join(",", list);
    }

    /// <summary>Plan tiers implied by legacy flags (for plans created before tiers existed).</summary>
    public static PlanTier EffectiveTier(PlanTier tier, bool allowsPremiumTemplates) =>
        tier == PlanTier.Free && allowsPremiumTemplates ? PlanTier.Pro : tier;
}
