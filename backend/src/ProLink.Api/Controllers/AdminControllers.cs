using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProLink.Api.Infrastructure;
using ProLink.Application.DTOs;
using ProLink.Application.Services;
using ProLink.Domain.Enums;

namespace ProLink.Api.Controllers;

/// <summary>
/// Admin panel API. Role is checked on every request (JWT role claim, issued from Users.Role) — normal users get 403.
/// Every change is written to AdminAuditLogs by <see cref="AdminService"/>.
/// </summary>
[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin")]
public sealed class AdminController(IAdminService admin) : ControllerBase
{
    // ---- Templates
    [HttpGet("templates")]
    public Task<IReadOnlyList<AdminTemplateDto>> Templates(CancellationToken ct) => admin.ListTemplatesAsync(ct);

    [HttpPost("templates")]
    public async Task<ActionResult<AdminTemplateDto>> CreateTemplate(AdminTemplateRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await admin.CreateTemplateAsync(User.GetUserId(), request, ct));

    [HttpPut("templates/{id:int}")]
    public Task<AdminTemplateDto> UpdateTemplate(int id, AdminTemplateRequest request, CancellationToken ct) =>
        admin.UpdateTemplateAsync(User.GetUserId(), id, request, ct);

    /// <summary>"Delete" archives: profiles already using the template keep working.</summary>
    [HttpDelete("templates/{id:int}")]
    public Task<AdminTemplateDto> ArchiveTemplate(int id, CancellationToken ct) =>
        admin.ArchiveTemplateAsync(User.GetUserId(), id, true, ct);

    [HttpPost("templates/{id:int}/restore")]
    public Task<AdminTemplateDto> RestoreTemplate(int id, CancellationToken ct) =>
        admin.ArchiveTemplateAsync(User.GetUserId(), id, false, ct);

    [HttpPut("templates/order")]
    public async Task<IActionResult> ReorderTemplates(ReorderTemplatesRequest request, CancellationToken ct)
    {
        await admin.ReorderTemplatesAsync(User.GetUserId(), request, ct);
        return NoContent();
    }

    [HttpPost("templates/{id:int}/preview")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<AdminTemplateDto> UploadPreview(int id, IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        return await admin.UploadTemplatePreviewAsync(User.GetUserId(), id, stream, file.Length, ct);
    }

    // ---- Plans
    [HttpGet("plans")]
    public Task<IReadOnlyList<AdminPlanDto>> Plans(CancellationToken ct) => admin.ListPlansAsync(ct);

    [HttpGet("plans/features")]
    public IReadOnlyList<FeatureOptionDto> Features() => admin.ListFeatureOptions();

    [HttpPost("plans")]
    public async Task<ActionResult<AdminPlanDto>> CreatePlan(AdminPlanRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await admin.CreatePlanAsync(User.GetUserId(), request, ct));

    [HttpPut("plans/{id:int}")]
    public Task<AdminPlanDto> UpdatePlan(int id, AdminPlanRequest request, CancellationToken ct) =>
        admin.UpdatePlanAsync(User.GetUserId(), id, request, ct);

    // ---- Users, subscriptions, payments
    [HttpGet("users")]
    public Task<PagedResult<AdminUserDto>> Users([FromQuery] string? search, [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20, CancellationToken ct = default) => admin.ListUsersAsync(search, page, pageSize, ct);

    /// <summary>view: renewals | cancellations | expiring (optional).</summary>
    [HttpGet("subscriptions")]
    public Task<PagedResult<AdminSubscriptionDto>> Subscriptions([FromQuery] SubscriptionStatus? status, [FromQuery] string? view,
        [FromQuery] string? search, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default) =>
        admin.ListSubscriptionsAsync(status, view, search, page, pageSize, ct);

    [HttpPost("subscriptions/{id:guid}/suspend")]
    public Task<AdminSubscriptionDto> Suspend(Guid id, AdminSubscriptionActionRequest request, CancellationToken ct) =>
        admin.SuspendAsync(User.GetUserId(), id, request.Reason, ct);

    [HttpPost("subscriptions/{id:guid}/reactivate")]
    public Task<AdminSubscriptionDto> Reactivate(Guid id, AdminSubscriptionActionRequest request, CancellationToken ct) =>
        admin.ReactivateAsync(User.GetUserId(), id, request.Reason, ct);

    [HttpGet("payments")]
    public Task<PagedResult<AdminPaymentDto>> Payments([FromQuery] PaymentStatus? status, [FromQuery] string? search,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default) =>
        admin.ListPaymentsAsync(status, search, page, pageSize, ct);

    // ---- Analytics & audit
    [HttpGet("analytics")]
    public Task<AdminAnalyticsDto> Analytics(CancellationToken ct) => admin.GetAnalyticsAsync(ct);

    [HttpGet("audit")]
    public Task<IReadOnlyList<AuditLogDto>> Audit(CancellationToken ct) => admin.ListAuditAsync(ct);
}
