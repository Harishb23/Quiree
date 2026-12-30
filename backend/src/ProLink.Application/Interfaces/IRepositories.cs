using ProLink.Domain.Entities;

namespace ProLink.Application.Interfaces;

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken ct = default);

    /// <summary>
    /// Saves a new record whose slug was free a moment ago. If another request took the slug in between (unique index),
    /// <paramref name="useNextSlug"/> runs and the save is repeated, a few times at most. Other errors are thrown as usual.
    /// </summary>
    Task SaveWithSlugAsync(Func<Task<bool>> slugTaken, Func<Task> useNextSlug, CancellationToken ct = default);
    void Remove<T>(T entity) where T : class;
    void RemoveRange<T>(IEnumerable<T> entities) where T : class;
}

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<User?> GetWithProfileAsync(Guid id, CancellationToken ct = default);
    Task<User?> GetByEmailAsync(string normalizedEmail, CancellationToken ct = default);
    Task<User?> GetByGoogleSubjectAsync(string subject, CancellationToken ct = default);
    Task<bool> SlugExistsAsync(string slug, CancellationToken ct = default);
    void Add(User user);
}

public interface IProfileRepository
{
    Task<UserProfile?> GetByUserIdAsync(Guid userId, CancellationToken ct = default);
    Task<PublicProfileSettings?> GetSettingsAsync(Guid userId, CancellationToken ct = default);

    /// <summary>Loads a public profile with settings, social links and published modes (with all sections).</summary>
    Task<User?> GetPublicProfileBySlugAsync(string slug, CancellationToken ct = default);

    /// <summary>Lightweight lookup for analytics: owner id, visibility and published mode ids.</summary>
    Task<(Guid UserId, bool IsPublic, List<Guid> PublishedModeIds)?> GetPublicOwnerAsync(string slug, CancellationToken ct = default);
}

public interface IProfileModeRepository
{
    Task<List<ProfileMode>> ListByUserAsync(Guid userId, CancellationToken ct = default);
    Task<ProfileMode?> GetAsync(Guid userId, Guid modeId, bool includeSections, CancellationToken ct = default);
    Task<int> CountByUserAsync(Guid userId, CancellationToken ct = default);
    Task<bool> NameExistsAsync(Guid userId, string modeName, Guid? excludeModeId, CancellationToken ct = default);
    void Add(ProfileMode mode);
}

public interface ITemplateRepository
{
    Task<List<ProfileTemplate>> ListActiveAsync(CancellationToken ct = default);
    Task<ProfileTemplate?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<ProfileTemplate?> GetByKeyAsync(string key, CancellationToken ct = default);
    Task<ProfileTemplate?> GetDefaultAsync(CancellationToken ct = default);
    /// <summary>Admin view: every template including inactive/archived ones.</summary>
    Task<List<ProfileTemplate>> ListAllAsync(CancellationToken ct = default);
    Task<Dictionary<int, int>> CountUsageAsync(CancellationToken ct = default);
    Task<Dictionary<string, int>> CountBusinessUsageAsync(CancellationToken ct = default);
    void Add(ProfileTemplate template);
}

public interface ISubscriptionRepository
{
    Task<List<SubscriptionPlan>> ListPlansAsync(CancellationToken ct = default);
    Task<SubscriptionPlan?> GetPlanAsync(int planId, CancellationToken ct = default);
    Task<SubscriptionPlan?> GetFreePlanAsync(CancellationToken ct = default);
    /// <summary>The latest active, unexpired subscription for the user.</summary>
    Task<Subscription?> GetCurrentAsync(Guid userId, DateTime now, CancellationToken ct = default);
    Task<List<Subscription>> ListExpiredActiveAsync(DateTime now, CancellationToken ct = default);
    /// <summary>Active subscriptions that are due: cancelled ones at expiry, others once the grace period has passed.</summary>
    Task<List<Subscription>> ListDueForExpiryAsync(DateTime now, DateTime graceCutoff, CancellationToken ct = default);
    /// <summary>Expired-but-honoured subscription (not cancelled, expired after graceCutoff).</summary>
    Task<Subscription?> GetInGraceAsync(Guid userId, DateTime now, DateTime graceCutoff, CancellationToken ct = default);
    /// <summary>All active subscriptions that have not ended yet — the current one plus any queued renewals/downgrades.</summary>
    Task<List<Subscription>> ListActiveAsync(Guid userId, DateTime now, CancellationToken ct = default);
    Task<Subscription?> GetLatestAsync(Guid userId, CancellationToken ct = default);
    Task<Subscription?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<Subscription>> ListExpiringBetweenAsync(DateTime from, DateTime to, CancellationToken ct = default);
    Task<List<SubscriptionPlan>> ListAllPlansAsync(CancellationToken ct = default);
    void AddPlan(SubscriptionPlan plan);
    void Add(Subscription subscription);
}

public interface IPaymentRepository
{
    Task<Payment?> GetByOrderIdAsync(string orderId, CancellationToken ct = default);
    Task<List<Payment>> ListByUserAsync(Guid userId, CancellationToken ct = default);
    Task<Payment?> GetLatestByUserAsync(Guid userId, CancellationToken ct = default);
    /// <summary>
    /// Records a webhook delivery. Returns false when the event id was already recorded (duplicate delivery).
    /// Saved immediately so concurrent retries are stopped by the unique index.
    /// </summary>
    Task<bool> TryRecordWebhookAsync(PaymentWebhookEvent webhookEvent, CancellationToken ct = default);
    void Add(Payment payment);
}

public interface IProfileAnalyticsRepository
{
    void Add(ProfileAnalyticsEvent analyticsEvent);
    Task<bool> ExistsSinceAsync(Guid userId, Domain.Enums.ProfileEventType type, string visitorHash, DateTime since, CancellationToken ct = default);
    Task<List<(DateOnly Day, Domain.Enums.ProfileEventType Type, int Count)>> DailyCountsAsync(Guid userId, DateTime from, CancellationToken ct = default);
    Task<Dictionary<Domain.Enums.ProfileEventType, int>> TotalsAsync(Guid userId, DateTime? from, CancellationToken ct = default);
    Task<List<(string Detail, int Count)>> TopDetailsAsync(Guid userId, Domain.Enums.ProfileEventType type, DateTime from, int take, CancellationToken ct = default);
}

public interface IEnquiryRepository
{
    Task<List<Enquiry>> ListAsync(int take, CancellationToken ct = default);
    void Add(Enquiry enquiry);
}
