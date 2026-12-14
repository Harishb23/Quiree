using ProLink.Domain.Common;
using ProLink.Domain.Enums;

namespace ProLink.Domain.Entities;

/// <summary>
/// One anonymous visitor interaction with a personal public profile. Visitors are identified only by a salted,
/// daily-rotating hash, so no personal data about viewers is stored.
/// </summary>
public class ProfileAnalyticsEvent : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid? ModeId { get; set; }
    public ProfileEventType EventType { get; set; }
    /// <summary>Extra context, e.g. the contact channel ("phone", "whatsapp") or social platform.</summary>
    public string? Detail { get; set; }
    public string VisitorHash { get; set; } = string.Empty;
    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
}
