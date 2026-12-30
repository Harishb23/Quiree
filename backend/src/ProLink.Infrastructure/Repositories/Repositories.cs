using Microsoft.EntityFrameworkCore;
using ProLink.Application.Interfaces;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;
using ProLink.Infrastructure.Data;

namespace ProLink.Infrastructure.Repositories;

public sealed class UnitOfWork(AppDbContext db) : IUnitOfWork
{
    private const int MaxSlugAttempts = 5;

    public Task<int> SaveChangesAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);

    public async Task SaveWithSlugAsync(Func<Task<bool>> slugTaken, Func<Task> useNextSlug, CancellationToken ct = default)
    {
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                await db.SaveChangesAsync(ct);
                return;
            }
            catch (DbUpdateException) when (attempt < MaxSlugAttempts)
            {
                // Asking the database is safer than reading the error text, which differs between SQL Server and SQLite.
                if (!await slugTaken()) throw;
            }
            // Nothing was saved and the new record is still pending, so it only needs another slug.
            await useNextSlug();
        }
    }

    public void Remove<T>(T entity) where T : class => db.Set<T>().Remove(entity);
    public void RemoveRange<T>(IEnumerable<T> entities) where T : class => db.Set<T>().RemoveRange(entities);
}

public sealed class UserRepository(AppDbContext db) : IUserRepository
{
    public Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        db.Users.FirstOrDefaultAsync(u => u.Id == id, ct);

    public Task<User?> GetWithProfileAsync(Guid id, CancellationToken ct = default) =>
        db.Users
            .Include(u => u.Profile).ThenInclude(p => p!.SocialLinks)
            .Include(u => u.PublicSettings)
            .FirstOrDefaultAsync(u => u.Id == id, ct);

    public Task<User?> GetByEmailAsync(string normalizedEmail, CancellationToken ct = default) =>
        db.Users.FirstOrDefaultAsync(u => u.NormalizedEmail == normalizedEmail, ct);

    public Task<User?> GetByGoogleSubjectAsync(string subject, CancellationToken ct = default) =>
        db.Users.FirstOrDefaultAsync(u => u.GoogleSubject == subject, ct);

    public Task<bool> SlugExistsAsync(string slug, CancellationToken ct = default) =>
        db.Users.AnyAsync(u => u.PublicSlug == slug, ct);

    public void Add(User user) => db.Users.Add(user);
}

public sealed class ProfileRepository(AppDbContext db) : IProfileRepository
{
    public Task<UserProfile?> GetByUserIdAsync(Guid userId, CancellationToken ct = default) =>
        db.UserProfiles.Include(p => p.SocialLinks).FirstOrDefaultAsync(p => p.UserId == userId, ct);

    public Task<PublicProfileSettings?> GetSettingsAsync(Guid userId, CancellationToken ct = default) =>
        db.PublicProfileSettings.FirstOrDefaultAsync(s => s.UserId == userId, ct);

    public Task<User?> GetPublicProfileBySlugAsync(string slug, CancellationToken ct = default) =>
        db.Users
            .AsNoTracking()
            .AsSplitQuery()
            .Include(u => u.Profile).ThenInclude(p => p!.SocialLinks)
            .Include(u => u.PublicSettings)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.Skills)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.WorkExperiences)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.Educations)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.Projects)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.Achievements)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.Certifications)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.Services)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.CustomSections)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.SocialLinks)
            .Include(u => u.Modes.Where(m => m.IsPublished)).ThenInclude(m => m.TemplateMapping!).ThenInclude(t => t.Template)
            .FirstOrDefaultAsync(u => u.PublicSlug == slug, ct);

    public async Task<(Guid UserId, bool IsPublic, List<Guid> PublishedModeIds)?> GetPublicOwnerAsync(string slug, CancellationToken ct = default)
    {
        var row = await db.Users.AsNoTracking().Where(u => u.PublicSlug == slug)
            .Select(u => new
            {
                u.Id,
                IsPublic = u.PublicSettings != null && u.PublicSettings.IsPublic,
                Modes = u.Modes.Where(m => m.IsPublished).Select(m => m.Id).ToList()
            })
            .FirstOrDefaultAsync(ct);
        return row is null ? null : (row.Id, row.IsPublic, row.Modes);
    }
}

public sealed class ProfileModeRepository(AppDbContext db) : IProfileModeRepository
{
    public Task<List<ProfileMode>> ListByUserAsync(Guid userId, CancellationToken ct = default) =>
        db.ProfileModes
            .Include(m => m.TemplateMapping!).ThenInclude(t => t.Template)
            .Where(m => m.UserId == userId)
            .OrderBy(m => m.SortOrder).ThenBy(m => m.CreatedAt)
            .ToListAsync(ct);

    public Task<ProfileMode?> GetAsync(Guid userId, Guid modeId, bool includeSections, CancellationToken ct = default)
    {
        IQueryable<ProfileMode> query = db.ProfileModes.Include(m => m.TemplateMapping!).ThenInclude(t => t.Template);
        if (includeSections)
        {
            query = query.AsSplitQuery()
                .Include(m => m.Skills).Include(m => m.WorkExperiences).Include(m => m.Educations)
                .Include(m => m.Projects).Include(m => m.Achievements).Include(m => m.Certifications)
                .Include(m => m.Services).Include(m => m.CustomSections).Include(m => m.SocialLinks);
        }
        return query.FirstOrDefaultAsync(m => m.Id == modeId && m.UserId == userId, ct);
    }

    public Task<int> CountByUserAsync(Guid userId, CancellationToken ct = default) =>
        db.ProfileModes.CountAsync(m => m.UserId == userId, ct);

    public Task<bool> NameExistsAsync(Guid userId, string modeName, Guid? excludeModeId, CancellationToken ct = default) =>
        db.ProfileModes.AnyAsync(m => m.UserId == userId && m.ModeName == modeName
                                      && (excludeModeId == null || m.Id != excludeModeId), ct);

    public void Add(ProfileMode mode) => db.ProfileModes.Add(mode);
}

public sealed class TemplateRepository(AppDbContext db) : ITemplateRepository
{
    public Task<List<ProfileTemplate>> ListActiveAsync(CancellationToken ct = default) =>
        db.ProfileTemplates.AsNoTracking().Where(t => t.IsActive).OrderBy(t => t.SortOrder).ToListAsync(ct);

    public Task<ProfileTemplate?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.ProfileTemplates.FirstOrDefaultAsync(t => t.Id == id, ct);

    public Task<ProfileTemplate?> GetByKeyAsync(string key, CancellationToken ct = default) =>
        db.ProfileTemplates.FirstOrDefaultAsync(t => t.Key == key, ct);

    /// <summary>New modes start on Modern Glass (the long-standing default) unless an admin deactivates it.</summary>
    public async Task<ProfileTemplate?> GetDefaultAsync(CancellationToken ct = default) =>
        await db.ProfileTemplates.FirstOrDefaultAsync(t => t.Key == ProLink.Application.Mapping.ModeMapper.FallbackTemplateKey
                                                          && t.IsActive && t.RequiredTier == PlanTier.Free, ct)
        ?? await db.ProfileTemplates
            .Where(t => t.IsActive && t.RequiredTier == PlanTier.Free && t.Audience == "Personal")
            .OrderBy(t => t.SortOrder).FirstOrDefaultAsync(ct);

    public Task<List<ProfileTemplate>> ListAllAsync(CancellationToken ct = default) =>
        db.ProfileTemplates.OrderBy(t => t.SortOrder).ThenBy(t => t.Id).ToListAsync(ct);

    public Task<Dictionary<int, int>> CountUsageAsync(CancellationToken ct = default) =>
        db.ModeTemplateMappings.GroupBy(m => m.TemplateId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, ct);

    public Task<Dictionary<string, int>> CountBusinessUsageAsync(CancellationToken ct = default) =>
        db.Businesses.Where(b => b.TemplateKey != null).GroupBy(b => b.TemplateKey!)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, ct);

    public void Add(ProfileTemplate template) => db.ProfileTemplates.Add(template);
}

public sealed class SubscriptionRepository(AppDbContext db) : ISubscriptionRepository
{
    public Task<List<SubscriptionPlan>> ListPlansAsync(CancellationToken ct = default) =>
        db.SubscriptionPlans.AsNoTracking().Where(p => p.IsActive).OrderBy(p => p.SortOrder).ToListAsync(ct);

    public Task<SubscriptionPlan?> GetPlanAsync(int planId, CancellationToken ct = default) =>
        db.SubscriptionPlans.FirstOrDefaultAsync(p => p.Id == planId, ct);

    public Task<SubscriptionPlan?> GetFreePlanAsync(CancellationToken ct = default) =>
        db.SubscriptionPlans.AsNoTracking().FirstOrDefaultAsync(p => p.Code == "free", ct);

    public Task<Subscription?> GetCurrentAsync(Guid userId, DateTime now, CancellationToken ct = default) =>
        db.Subscriptions.Include(s => s.Plan)
            .Where(s => s.UserId == userId && s.Status == SubscriptionStatus.Active
                        && s.StartsAt <= now && s.ExpiresAt > now)
            .OrderByDescending(s => s.ExpiresAt)
            .FirstOrDefaultAsync(ct);

    public Task<List<Subscription>> ListExpiredActiveAsync(DateTime now, CancellationToken ct = default) =>
        db.Subscriptions.Where(s => s.Status == SubscriptionStatus.Active && s.ExpiresAt <= now).ToListAsync(ct);

    public Task<List<Subscription>> ListDueForExpiryAsync(DateTime now, DateTime graceCutoff, CancellationToken ct = default) =>
        db.Subscriptions.Where(s => s.Status == SubscriptionStatus.Active
                                    && ((s.CancelledAt != null && s.ExpiresAt <= now) || s.ExpiresAt <= graceCutoff))
            .ToListAsync(ct);

    public Task<Subscription?> GetInGraceAsync(Guid userId, DateTime now, DateTime graceCutoff, CancellationToken ct = default) =>
        db.Subscriptions.Include(s => s.Plan)
            .Where(s => s.UserId == userId && s.Status == SubscriptionStatus.Active && s.CancelledAt == null
                        && s.ExpiresAt <= now && s.ExpiresAt > graceCutoff)
            .OrderByDescending(s => s.ExpiresAt)
            .FirstOrDefaultAsync(ct);

    public Task<List<Subscription>> ListActiveAsync(Guid userId, DateTime now, CancellationToken ct = default) =>
        db.Subscriptions.Include(s => s.Plan)
            .Where(s => s.UserId == userId && s.Status == SubscriptionStatus.Active && s.ExpiresAt > now)
            .OrderBy(s => s.StartsAt)
            .ToListAsync(ct);

    public Task<Subscription?> GetLatestAsync(Guid userId, CancellationToken ct = default) =>
        db.Subscriptions.Include(s => s.Plan).Where(s => s.UserId == userId)
            .OrderByDescending(s => s.UpdatedAt).FirstOrDefaultAsync(ct);

    public Task<Subscription?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        db.Subscriptions.Include(s => s.Plan).Include(s => s.User).FirstOrDefaultAsync(s => s.Id == id, ct);

    public Task<List<Subscription>> ListExpiringBetweenAsync(DateTime from, DateTime to, CancellationToken ct = default) =>
        db.Subscriptions.Include(s => s.Plan)
            .Where(s => s.Status == SubscriptionStatus.Active && s.ExpiresAt > from && s.ExpiresAt <= to && s.ReminderSentAt == null)
            .Take(500)
            .ToListAsync(ct);

    public Task<List<SubscriptionPlan>> ListAllPlansAsync(CancellationToken ct = default) =>
        db.SubscriptionPlans.OrderBy(p => p.SortOrder).ThenBy(p => p.Id).ToListAsync(ct);

    public void AddPlan(SubscriptionPlan plan) => db.SubscriptionPlans.Add(plan);

    public void Add(Subscription subscription) => db.Subscriptions.Add(subscription);
}

public sealed class PaymentRepository(AppDbContext db) : IPaymentRepository
{
    public Task<Payment?> GetByOrderIdAsync(string orderId, CancellationToken ct = default) =>
        db.Payments.Include(p => p.Plan).FirstOrDefaultAsync(p => p.RazorpayOrderId == orderId, ct);

    public Task<List<Payment>> ListByUserAsync(Guid userId, CancellationToken ct = default) =>
        db.Payments.AsNoTracking().Include(p => p.Plan)
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(ct);

    public Task<Payment?> GetLatestByUserAsync(Guid userId, CancellationToken ct = default) =>
        db.Payments.AsNoTracking().Where(p => p.UserId == userId).OrderByDescending(p => p.CreatedAt).FirstOrDefaultAsync(ct);

    public async Task<bool> TryRecordWebhookAsync(PaymentWebhookEvent webhookEvent, CancellationToken ct = default)
    {
        if (await db.PaymentWebhookEvents.AnyAsync(e => e.EventId == webhookEvent.EventId, ct)) return false;
        db.PaymentWebhookEvents.Add(webhookEvent);
        try
        {
            await db.SaveChangesAsync(ct);
            return true;
        }
        catch (DbUpdateException)
        {
            // A concurrent retry inserted the same event id first (unique index).
            db.Entry(webhookEvent).State = EntityState.Detached;
            return false;
        }
    }

    public void Add(Payment payment) => db.Payments.Add(payment);
}

public sealed class ProfileAnalyticsRepository(AppDbContext db) : IProfileAnalyticsRepository
{
    public void Add(ProfileAnalyticsEvent analyticsEvent) => db.ProfileAnalyticsEvents.Add(analyticsEvent);

    public Task<bool> ExistsSinceAsync(Guid userId, ProfileEventType type, string visitorHash, DateTime since, CancellationToken ct = default) =>
        db.ProfileAnalyticsEvents.AnyAsync(e => e.UserId == userId && e.EventType == type && e.VisitorHash == visitorHash
                                                && e.OccurredAt >= since, ct);

    public async Task<List<(DateOnly Day, ProfileEventType Type, int Count)>> DailyCountsAsync(Guid userId, DateTime from, CancellationToken ct = default)
    {
        // Pulled as raw timestamps (bounded by the date range) so day bucketing works the same on SQL Server and SQLite.
        var rows = await db.ProfileAnalyticsEvents.AsNoTracking()
            .Where(e => e.UserId == userId && e.OccurredAt >= from)
            .Select(e => new { e.OccurredAt, e.EventType })
            .ToListAsync(ct);
        return rows.GroupBy(r => (Day: DateOnly.FromDateTime(r.OccurredAt), r.EventType))
            .Select(g => (g.Key.Day, g.Key.EventType, g.Count()))
            .ToList();
    }

    public Task<Dictionary<ProfileEventType, int>> TotalsAsync(Guid userId, DateTime? from, CancellationToken ct = default) =>
        db.ProfileAnalyticsEvents.AsNoTracking()
            .Where(e => e.UserId == userId && (from == null || e.OccurredAt >= from))
            .GroupBy(e => e.EventType)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, ct);

    public async Task<List<(string Detail, int Count)>> TopDetailsAsync(Guid userId, ProfileEventType type, DateTime from, int take, CancellationToken ct = default)
    {
        var rows = await db.ProfileAnalyticsEvents.AsNoTracking()
            .Where(e => e.UserId == userId && e.EventType == type && e.OccurredAt >= from && e.Detail != null)
            .GroupBy(e => e.Detail!)
            .Select(g => new { Detail = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count).Take(take)
            .ToListAsync(ct);
        return rows.Select(r => (r.Detail, r.Count)).ToList();
    }
}

public sealed class EnquiryRepository(AppDbContext db) : IEnquiryRepository
{
    public Task<List<Enquiry>> ListAsync(int take, CancellationToken ct = default) =>
        db.Enquiries.AsNoTracking().OrderByDescending(e => e.CreatedAt).Take(take).ToListAsync(ct);

    public void Add(Enquiry enquiry) => db.Enquiries.Add(enquiry);
}
