namespace ProLink.Domain.Enums;

public enum UserRole
{
    User = 0,
    Admin = 1
}

/// <summary>Chosen at registration. A login is either a personal identity or a business owner/team member.</summary>
public enum AccountType
{
    Personal = 0,
    Business = 1
}

public enum ModeType
{
    General = 0,
    Developer = 1,
    HR = 2,
    Entrepreneur = 3,
    Marketing = 4,
    Consultant = 5
}

public enum SocialPlatform
{
    LinkedIn = 0,
    Instagram = 1,
    Facebook = 2,
    WhatsApp = 3,
    GitHub = 4,
    Twitter = 5,
    YouTube = 6,
    Website = 7
}

/// <summary>
/// Lifecycle of a paid subscription. "Free" is not stored: a user without a current subscription is on the free plan.
/// </summary>
public enum SubscriptionStatus
{
    Pending = 0,
    Active = 1,
    Expired = 2,
    Cancelled = 3,
    PaymentFailed = 4,
    /// <summary>Switched off by an administrator (audited). No entitlements while suspended.</summary>
    Suspended = 5
}

/// <summary>Entitlement level of a plan. Templates declare the minimum tier they need.</summary>
public enum PlanTier
{
    Free = 0,
    Pro = 1,
    Business = 2
}

public enum BillingInterval
{
    None = 0,
    Monthly = 1,
    Yearly = 2
}

/// <summary>Visitor interactions recorded for personal profile analytics.</summary>
public enum ProfileEventType
{
    ProfileView = 0,
    /// <summary>Visit that arrived with no referrer (QR scans, typed or app-opened links).</summary>
    DirectOpen = 1,
    ContactClick = 2,
    VCardDownload = 3,
    Share = 4,
    SocialClick = 5
}

public enum PaymentStatus
{
    Created = 0,
    Captured = 1,
    Failed = 2
}

public enum EnquiryStatus
{
    New = 0,
    InProgress = 1,
    Closed = 2
}
