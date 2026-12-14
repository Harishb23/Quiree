using Microsoft.Extensions.Options;
using ProLink.Application.Common;
using ProLink.Application.DTOs;
using ProLink.Application.Interfaces;
using ProLink.Application.Mapping;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;

namespace ProLink.Application.Services;

public sealed class TemplateService(
    ITemplateRepository templates,
    IProfileModeRepository modes,
    IBusinessRepository businesses,
    ISubscriptionService subscriptions,
    IOptions<SubscriptionOptions> subscriptionOptions,
    IUnitOfWork uow,
    TimeProvider clock) : ITemplateService
{
    public async Task<IReadOnlyList<TemplateDto>> ListAsync(Guid? userId, CancellationToken ct = default)
    {
        var entitlements = await EntitlementsAsync(userId, ct);
        return (await templates.ListActiveAsync(ct))
            .Where(t => t.ArchivedAt is null)
            .Select(t => ToDto(t, entitlements))
            .ToList();
    }

    public async Task<TemplateDto> GetAsync(string idOrKey, Guid? userId, CancellationToken ct = default)
    {
        var template = int.TryParse(idOrKey, out var id)
            ? await templates.GetByIdAsync(id, ct)
            : await templates.GetByKeyAsync((idOrKey ?? string.Empty).Trim().ToLowerInvariant(), ct);
        if (template is null || !template.IsActive || template.ArchivedAt is not null)
            throw new NotFoundException("Template not found.");
        return ToDto(template, await EntitlementsAsync(userId, ct));
    }

    public async Task<ModeSummaryDto> AssignToModeAsync(Guid userId, Guid modeId, int templateId,
        CancellationToken ct = default)
    {
        var mode = await modes.GetAsync(userId, modeId, false, ct) ?? throw new NotFoundException("Profile mode not found.");
        var template = await templates.GetByIdAsync(templateId, ct);
        if (template is null || !template.IsActive || template.ArchivedAt is not null) throw new NotFoundException("Template not found.");
        if (template.Audience != "Personal")
            throw new BusinessValidationException("That template is designed for business profiles.");

        TemplateAccess.EnsureCanUse(template, await subscriptions.GetEntitlementsAsync(userId, ct));

        if (mode.TemplateMapping is null)
            mode.TemplateMapping = new ModeTemplateMapping { ProfileModeId = mode.Id, TemplateId = template.Id };
        else
            mode.TemplateMapping.TemplateId = template.Id;

        mode.TemplateMapping.Template = template;
        mode.TemplateMapping.UpdatedAt = clock.GetUtcNow().UtcDateTime;
        await uow.SaveChangesAsync(ct);
        return ModeMapper.ToSummary(mode);
    }

    public async Task<string?> AssignToBusinessAsync(Guid userId, Guid businessId, int? templateId, CancellationToken ct = default)
    {
        var access = await businesses.GetAccessAsync(businessId, userId, ct) ?? throw new NotFoundException("Business not found.");
        if (access.Role > BusinessRole.Manager) throw new ForbiddenException("Only owners and managers can change the design.");
        var business = access.Business;

        if (templateId is null)
        {
            business.TemplateKey = null;
        }
        else
        {
            var template = await templates.GetByIdAsync(templateId.Value, ct);
            if (template is null || !template.IsActive || template.ArchivedAt is not null) throw new NotFoundException("Template not found.");
            if (template.Audience != "Business")
                throw new BusinessValidationException("That template is designed for personal profiles.");
            // Entitlements belong to the business owner, whoever (manager) is applying the template.
            TemplateAccess.EnsureCanUse(template, await subscriptions.GetEntitlementsAsync(business.OwnerId, ct));
            business.TemplateKey = template.Key;
        }

        business.UpdatedAt = clock.GetUtcNow().UtcDateTime;
        await uow.SaveChangesAsync(ct);
        return business.TemplateKey;
    }

    public async Task<string?> ResolveBusinessTemplateAsync(Guid ownerId, string? templateKey, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(templateKey)) return null;
        var template = await templates.GetByKeyAsync(templateKey, ct);
        if (template is null) return null;
        var entitlements = await subscriptions.GetEntitlementsAsync(ownerId, ct);
        return TemplateAccess.CanUse(template, entitlements) ? template.Key : null;
    }

    private async Task<EntitlementsDto?> EntitlementsAsync(Guid? userId, CancellationToken ct) =>
        userId is { } id ? await subscriptions.GetEntitlementsAsync(id, ct) : null;

    private TemplateDto ToDto(ProfileTemplate t, EntitlementsDto? entitlements)
    {
        var tier = TemplateAccess.RequiredTier(t);
        // Signed-out visitors (template gallery on the website) also see everything unlocked during a promotion.
        var locked = tier > PlanTier.Free && !subscriptionOptions.Value.UnlockAllFeatures
                     && (entitlements is null || !TemplateAccess.CanUse(t, entitlements));
        return new TemplateDto(t.Id, t.Key, t.Name, t.Description, tier > PlanTier.Free, locked, tier, t.Category,
            t.Audience, TemplateAccess.SplitLines(t.Features), t.PreviewImageUrl, t.SortOrder);
    }
}
