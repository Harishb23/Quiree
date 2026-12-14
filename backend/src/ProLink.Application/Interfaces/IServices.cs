using ProLink.Application.DTOs;

namespace ProLink.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default);
    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task<AuthResponse> GoogleLoginAsync(GoogleLoginRequest request, CancellationToken ct = default);
    Task ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken ct = default);
    Task ResetPasswordAsync(ResetPasswordRequest request, CancellationToken ct = default);
    Task ChangePasswordAsync(Guid userId, ChangePasswordRequest request, CancellationToken ct = default);
    Task<CurrentUserDto> GetCurrentUserAsync(Guid userId, CancellationToken ct = default);
    Task<UsernameAvailabilityDto> CheckUsernameAsync(string username, CancellationToken ct = default);
}

public interface IProfileService
{
    Task<ProfileDto> GetAsync(Guid userId, CancellationToken ct = default);
    Task<ProfileDto> UpdateAsync(Guid userId, UpdateProfileRequest request, CancellationToken ct = default);
    Task<ProfileDto> UpdatePhotoAsync(Guid userId, Stream content, string fileName, long length, CancellationToken ct = default);
    Task<ProfileDto> RemovePhotoAsync(Guid userId, CancellationToken ct = default);
}

public interface IProfileModeService
{
    Task<IReadOnlyList<ModeSummaryDto>> ListAsync(Guid userId, CancellationToken ct = default);
    Task<ModeDetailDto> GetAsync(Guid userId, Guid modeId, CancellationToken ct = default);
    Task<ModeDetailDto> CreateAsync(Guid userId, ModeUpsertRequest request, CancellationToken ct = default);
    Task<ModeDetailDto> UpdateAsync(Guid userId, Guid modeId, ModeUpsertRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid userId, Guid modeId, CancellationToken ct = default);
    Task<ModeSummaryDto> SetPublishedAsync(Guid userId, Guid modeId, bool isPublished, CancellationToken ct = default);
    Task<IReadOnlyList<ModeSummaryDto>> SetDefaultAsync(Guid userId, Guid modeId, CancellationToken ct = default);
    /// <summary>Owner-only preview, rendered exactly as viewers would see it (even if unpublished).</summary>
    Task<PublicProfileDto> PreviewAsync(Guid userId, Guid modeId, CancellationToken ct = default);
    Task<ModeDetailDto> UpdateAppearanceAsync(Guid userId, Guid modeId, ModeAppearanceDto appearance, CancellationToken ct = default);
    /// <summary>Uploads a cover or background image for the owner's mode and returns its URL.</summary>
    Task<MediaUploadResultDto> UploadMediaAsync(Guid userId, Guid modeId, string kind, Stream content, long length, CancellationToken ct = default);
}

public interface ITemplateService
{
    Task<IReadOnlyList<TemplateDto>> ListAsync(Guid? userId, CancellationToken ct = default);
    Task<TemplateDto> GetAsync(string idOrKey, Guid? userId, CancellationToken ct = default);
    Task<ModeSummaryDto> AssignToModeAsync(Guid userId, Guid modeId, int templateId, CancellationToken ct = default);
    /// <summary>Applies (or clears, when templateId is null) a premium storefront template on a business.</summary>
    Task<string?> AssignToBusinessAsync(Guid userId, Guid businessId, int? templateId, CancellationToken ct = default);
    /// <summary>The template key a viewer should see, falling back when the owner's plan no longer covers it.</summary>
    Task<string?> ResolveBusinessTemplateAsync(Guid ownerId, string? templateKey, CancellationToken ct = default);
}

public interface IProfileAnalyticsService
{
    /// <summary>Anonymous visitor event on a public profile. Silently ignores unknown/private profiles.</summary>
    Task RecordAsync(string slug, RecordProfileEventRequest request, VisitorContext visitor, CancellationToken ct = default);
    Task<ProfileAnalyticsDto> GetForOwnerAsync(Guid userId, int days, CancellationToken ct = default);
}

public interface IPublicProfileService
{
    Task<PublicProfileDto> GetAsync(string slug, CancellationToken ct = default);
    Task<VCardFile> GetVCardAsync(string slug, Guid? modeId, CancellationToken ct = default);
    Task<string> GetManifestJsonAsync(string slug, CancellationToken ct = default);
    Task<string> GetQrManifestJsonAsync(string slug, CancellationToken ct = default);
}

public interface IQrCodeService
{
    Task<QrCodeInfoDto> GetForUserAsync(Guid userId, CancellationToken ct = default);
    Task<byte[]> GetPngForUserAsync(Guid userId, int size, CancellationToken ct = default);
    Task<string> GetSvgForUserAsync(Guid userId, CancellationToken ct = default);
}

public interface ISubscriptionService
{
    Task<IReadOnlyList<PlanDto>> ListPlansAsync(CancellationToken ct = default);
    Task<EntitlementsDto> GetEntitlementsAsync(Guid userId, CancellationToken ct = default);
    Task<SubscriptionStatusDto> GetStatusAsync(Guid userId, CancellationToken ct = default);
    Task<CreateOrderResponse> CreateOrderAsync(Guid userId, CreateOrderRequest request, CancellationToken ct = default);
    Task<SubscriptionStatusDto> VerifyPaymentAsync(Guid userId, VerifyPaymentRequest request, CancellationToken ct = default);
    Task HandleWebhookAsync(string payload, string signature, CancellationToken ct = default) =>
        HandleWebhookAsync(payload, signature, null, ct);
    /// <summary>eventId is Razorpay's X-Razorpay-Event-Id header; duplicates are ignored.</summary>
    Task HandleWebhookAsync(string payload, string signature, string? eventId, CancellationToken ct = default);
    Task<IReadOnlyList<PaymentDto>> GetPaymentHistoryAsync(Guid userId, CancellationToken ct = default);
    Task<int> ExpireDueSubscriptionsAsync(CancellationToken ct = default);
    /// <summary>What purchasing the plan would do now (new, renewal, upgrade with credited days, or scheduled downgrade).</summary>
    Task<CheckoutQuoteDto> GetQuoteAsync(Guid userId, int planId, CancellationToken ct = default);
    /// <summary>Stops renewal; benefits continue until the end of the paid period.</summary>
    Task<SubscriptionStatusDto> CancelAsync(Guid userId, CancelSubscriptionRequest request, CancellationToken ct = default);
    /// <summary>Records a checkout the user closed or that failed in the browser (never activates anything).</summary>
    Task ReportCheckoutFailureAsync(Guid userId, string orderId, string? reason, CancellationToken ct = default);
}

public interface IEnquiryService
{
    Task<EnquiryDto> CreateAsync(CreateEnquiryRequest request, CancellationToken ct = default);
    Task<IReadOnlyList<EnquiryDto>> ListAsync(CancellationToken ct = default);
}

public interface IDashboardService
{
    Task<DashboardOverviewDto> GetOverviewAsync(Guid userId, CancellationToken ct = default);
}

public interface IAccountService
{
    Task<PublicSettingsDto> GetPublicSettingsAsync(Guid userId, CancellationToken ct = default);
    Task<PublicSettingsDto> UpdatePublicSettingsAsync(Guid userId, UpdatePublicSettingsRequest request, CancellationToken ct = default);
}
