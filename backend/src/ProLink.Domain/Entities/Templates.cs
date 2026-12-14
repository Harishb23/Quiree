using ProLink.Domain.Common;
using ProLink.Domain.Enums;

namespace ProLink.Domain.Entities;

public class ProfileTemplate
{
    public int Id { get; set; }
    /// <summary>Stable key used by the frontend renderer, e.g. "modern-glass".</summary>
    public string Key { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    /// <summary>Kept in sync with RequiredTier (true when RequiredTier is above Free) for older clients.</summary>
    public bool IsPremium { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }

    /// <summary>Minimum plan tier needed to apply the template. Everyone can preview every template.</summary>
    public PlanTier RequiredTier { get; set; } = PlanTier.Free;
    /// <summary>personal | professional | business | portfolio | restaurant | creator | corporate</summary>
    public string Category { get; set; } = "personal";
    /// <summary>Personal templates style profile modes; Business templates style business storefronts.</summary>
    public string Audience { get; set; } = "Personal";
    /// <summary>Newline-separated list of what the template includes (shown on the details page).</summary>
    public string Features { get; set; } = string.Empty;
    /// <summary>Optional uploaded preview image; when empty the frontend renders a live preview.</summary>
    public string? PreviewImageUrl { get; set; }
    /// <summary>Archived templates are hidden from the marketplace; profiles already using them keep working.</summary>
    public DateTime? ArchivedAt { get; set; }
}

public class ModeTemplateMapping : BaseEntity
{
    public Guid ProfileModeId { get; set; }
    public ProfileMode? ProfileMode { get; set; }
    public int TemplateId { get; set; }
    public ProfileTemplate? Template { get; set; }
}

public class PublicProfileSettings : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public bool IsPublic { get; set; } = true;
    /// <summary>Lets viewers pick one or more modes ("Your Choice Mode").</summary>
    public bool AllowViewerModeSelection { get; set; } = true;
    /// <summary>Permanent public URL the QR code encodes. Set once and never regenerated.</summary>
    public string PermanentUrl { get; set; } = string.Empty;
    /// <summary>Stable QR reference id (also immutable).</summary>
    public string QrReference { get; set; } = string.Empty;
    public DateTime QrGeneratedAt { get; set; } = DateTime.UtcNow;
}
