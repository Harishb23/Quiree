using ProLink.Application.Common;
using ProLink.Application.DTOs;
using ProLink.Application.Interfaces;
using ProLink.Application.Services.Businesses;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;

namespace ProLink.Application.Services;

/// <summary>
/// Anonymous visitor analytics for personal profiles. Counts are real events recorded from the public page;
/// duplicate views by the same visitor on the same day are collapsed and bots are ignored.
/// </summary>
public sealed class ProfileAnalyticsService(
    IProfileRepository profiles,
    IProfileAnalyticsRepository analytics,
    ISubscriptionService subscriptions,
    VisitorHasher hasher,
    IUnitOfWork uow,
    TimeProvider clock) : IProfileAnalyticsService
{
    public async Task RecordAsync(string slug, RecordProfileEventRequest request, VisitorContext visitorContext,
        CancellationToken ct = default)
    {
        if (VisitorHasher.IsAutomated(visitorContext.UserAgent)) return;
        var normalized = (slug ?? string.Empty).Trim().ToLowerInvariant();
        if (normalized.Length is 0 or > SlugRules.MaxLength) return;

        var found = await profiles.GetPublicOwnerAsync(normalized, ct);
        if (found is not { IsPublic: true } owner) return;
        // The owner looking at their own page is not a visitor.
        if (visitorContext.UserId == owner.UserId) return;
        // Only modes that are actually published on this profile can be referenced.
        var modeId = request.ModeId is { } id && owner.PublishedModeIds.Contains(id) ? id : (Guid?)null;

        var now = clock.GetUtcNow().UtcDateTime;
        var visitor = hasher.Hash(owner.UserId, visitorContext);
        var detail = string.IsNullOrWhiteSpace(request.Detail) ? null : request.Detail.Trim().ToLowerInvariant();
        if (detail is { Length: > 40 }) detail = detail[..40];

        var types = new List<ProfileEventType> { request.Type };
        if (request.Type == ProfileEventType.ProfileView && request.Direct) types.Add(ProfileEventType.DirectOpen);

        foreach (var type in types)
        {
            // One view / direct open per visitor per day; interactions are counted each time.
            if (type is ProfileEventType.ProfileView or ProfileEventType.DirectOpen
                && await analytics.ExistsSinceAsync(owner.UserId, type, visitor, now.Date, ct))
                continue;
            analytics.Add(new ProfileAnalyticsEvent
            {
                UserId = owner.UserId, ModeId = modeId, EventType = type, Detail = detail, VisitorHash = visitor, OccurredAt = now
            });
        }
        await uow.SaveChangesAsync(ct);
    }

    public async Task<ProfileAnalyticsDto> GetForOwnerAsync(Guid userId, int days, CancellationToken ct = default)
    {
        days = Math.Clamp(days, 7, 90);
        var entitlements = await subscriptions.GetEntitlementsAsync(userId, ct);
        var now = clock.GetUtcNow().UtcDateTime;
        var from = now.Date.AddDays(-(days - 1));

        var totals = await analytics.TotalsAsync(userId, from, ct);
        var allTime = await analytics.TotalsAsync(userId, null, ct);
        int T(ProfileEventType t) => totals.GetValueOrDefault(t);

        // Free plans see headline numbers; the daily chart and channel breakdown are part of profile_analytics.
        var detailed = entitlements.Has(PlanFeatures.ProfileAnalytics);
        var series = new List<AnalyticsPointDto>();
        var channels = new List<KeyValuePair<string, int>>();
        if (detailed)
        {
            var daily = await analytics.DailyCountsAsync(userId, from, ct);
            for (var d = DateOnly.FromDateTime(from); d <= DateOnly.FromDateTime(now); d = d.AddDays(1))
            {
                int C(ProfileEventType t) => daily.Where(x => x.Day == d && x.Type == t).Sum(x => x.Count);
                series.Add(new AnalyticsPointDto(d, C(ProfileEventType.ProfileView), C(ProfileEventType.DirectOpen),
                    C(ProfileEventType.ContactClick), C(ProfileEventType.VCardDownload)));
            }
            channels = (await analytics.TopDetailsAsync(userId, ProfileEventType.ContactClick, from, 6, ct))
                .Select(x => new KeyValuePair<string, int>(x.Detail, x.Count)).ToList();
        }

        return new ProfileAnalyticsDto(detailed, days, T(ProfileEventType.ProfileView), T(ProfileEventType.DirectOpen),
            T(ProfileEventType.ContactClick), T(ProfileEventType.VCardDownload), T(ProfileEventType.Share),
            allTime.GetValueOrDefault(ProfileEventType.ProfileView), series, channels);
    }
}
