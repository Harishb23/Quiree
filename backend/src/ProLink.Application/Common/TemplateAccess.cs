using ProLink.Application.DTOs;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;

namespace ProLink.Application.Common;

/// <summary>Template entitlement rules, used everywhere a template is applied or listed.</summary>
public static class TemplateAccess
{
    public static PlanTier RequiredTier(ProfileTemplate t) => PlanFeatures.EffectiveTier(t.RequiredTier, t.IsPremium);

    public static bool CanUse(ProfileTemplate t, EntitlementsDto entitlements) =>
        entitlements.AllFeaturesUnlocked || RequiredTier(t) <= entitlements.Tier;

    public static void EnsureCanUse(ProfileTemplate t, EntitlementsDto entitlements)
    {
        if (CanUse(t, entitlements)) return;
        var plan = RequiredTier(t) == PlanTier.Business ? "Business" : "Pro";
        throw new PlanLimitException($"\"{t.Name}\" is a premium template. Upgrade to the {plan} plan to use it.");
    }

    public static IReadOnlyList<string> SplitLines(string? value) =>
        (value ?? string.Empty).Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}
