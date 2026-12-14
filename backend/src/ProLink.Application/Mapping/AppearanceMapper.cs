using System.Text.Json;
using ProLink.Application.Common;
using ProLink.Application.DTOs;

namespace ProLink.Application.Mapping;

/// <summary>Reads, validates and stores <see cref="ModeAppearanceDto"/> (ProfileModes.AppearanceJson).</summary>
public static class AppearanceMapper
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public static ModeAppearanceDto? Read(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try { return JsonSerializer.Deserialize<ModeAppearanceDto>(json, Json); }
        catch (JsonException) { return null; }
    }

    /// <summary>
    /// Normalises input and enforces plan entitlements. Throws <see cref="PlanLimitException"/> when the request uses
    /// a feature the plan doesn't include, so premium customisation can't be saved by calling the API directly.
    /// </summary>
    public static string? Write(ModeAppearanceDto input, EntitlementsDto entitlements)
    {
        var a = Normalize(input);
        if (a.UsesAdvanced && !entitlements.Has(PlanFeatures.AdvancedCustomization))
            throw new PlanLimitException("Custom colours, fonts, button styles and background images are available on the Pro plan.");
        if (a.VideoUrl is not null && !entitlements.Has(PlanFeatures.VideoProfile))
            throw new PlanLimitException("Video profiles are available on the Pro plan.");

        var empty = a.CoverImageUrl is null && a.HiddenSections.Count == 0 && !a.UsesAdvanced && a.VideoUrl is null;
        return empty ? null : JsonSerializer.Serialize(a, Json);
    }

    /// <summary>
    /// What viewers get: premium settings are dropped when the owner's plan no longer includes them (e.g. after the
    /// subscription and grace period end), so expired plans fall back to the free experience automatically.
    /// </summary>
    public static ModeAppearanceDto? ForViewers(string? json, EntitlementsDto entitlements)
    {
        var a = Read(json);
        if (a is null) return null;
        if (!entitlements.Has(PlanFeatures.AdvancedCustomization))
        {
            a.PrimaryColor = null;
            a.SecondaryColor = null;
            a.FontFamily = null;
            a.ButtonStyle = null;
            a.BackgroundImageUrl = null;
        }
        if (!entitlements.Has(PlanFeatures.VideoProfile)) a.VideoUrl = null;
        return a;
    }

    private static ModeAppearanceDto Normalize(ModeAppearanceDto a)
    {
        static string? Clean(string? v) => string.IsNullOrWhiteSpace(v) ? null : v.Trim();
        var font = Clean(a.FontFamily)?.ToLowerInvariant();
        if (font is not null && !ModeAppearanceDto.Fonts.Contains(font)) throw new BusinessValidationException("Unknown font.");
        var button = Clean(a.ButtonStyle)?.ToLowerInvariant();
        if (button is not null && !ModeAppearanceDto.ButtonStyles.Contains(button)) throw new BusinessValidationException("Unknown button style.");
        var hidden = a.HiddenSections.Select(s => s.Trim().ToLowerInvariant()).Distinct().ToList();
        if (hidden.Any(h => !ModeAppearanceDto.SectionKeys.Contains(h))) throw new BusinessValidationException("Unknown section.");

        return new ModeAppearanceDto
        {
            CoverImageUrl = Clean(a.CoverImageUrl),
            HiddenSections = hidden,
            PrimaryColor = Clean(a.PrimaryColor)?.ToUpperInvariant(),
            SecondaryColor = Clean(a.SecondaryColor)?.ToUpperInvariant(),
            FontFamily = font,
            ButtonStyle = button,
            BackgroundImageUrl = Clean(a.BackgroundImageUrl),
            VideoUrl = Clean(a.VideoUrl)
        };
    }
}
