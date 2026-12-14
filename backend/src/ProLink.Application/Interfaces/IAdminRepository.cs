using ProLink.Domain.Entities;
using ProLink.Domain.Enums;

namespace ProLink.Application.Interfaces;

public sealed record AdminUserRow(Guid Id, string Email, string FullName, AccountType AccountType, UserRole Role,
    DateTime CreatedAt, DateTime? LastLoginAt, string? PlanName, SubscriptionStatus? SubscriptionStatus, DateTime? ExpiresAt);

public sealed record AdminSubscriptionRow(Guid Id, Guid UserId, string UserEmail, string PlanCode, string PlanName,
    SubscriptionStatus Status, DateTime? StartsAt, DateTime? ExpiresAt, DateTime? CancelledAt, string? CancelReason,
    DateTime? SuspendedAt, string? SuspendedReason, DateTime CreatedAt);

public sealed record AdminPaymentRow(Guid Id, Guid UserId, string UserEmail, string PlanName, long AmountInPaise,
    string Currency, PaymentStatus Status, string Purpose, string RazorpayOrderId, string? RazorpayPaymentId,
    string? ReceiptNumber, string? FailureReason, DateTime CreatedAt, DateTime? PaidAt);

public sealed record AdminStatsRow(int TotalUsers, int PersonalUsers, int BusinessUsers, int ActiveSubscriptions,
    int PaidUsers, long RevenueInPaise, long RevenueLast30DaysInPaise, int FailedPaymentsLast30Days,
    int ProfileViews, int DirectOpens, int BusinessQrScans, int TotalProfiles, int TotalBusinesses);

/// <summary>Read models for the admin panel. All numbers come straight from the database.</summary>
public interface IAdminRepository
{
    Task<(List<AdminUserRow> Items, int Total)> ListUsersAsync(string? search, int page, int pageSize, DateTime now, CancellationToken ct = default);
    Task<(List<AdminSubscriptionRow> Items, int Total)> ListSubscriptionsAsync(SubscriptionStatus? status, string? view, string? search, int page, int pageSize, DateTime now, CancellationToken ct = default);
    Task<(List<AdminPaymentRow> Items, int Total)> ListPaymentsAsync(PaymentStatus? status, string? search, int page, int pageSize, CancellationToken ct = default);
    Task<AdminStatsRow> GetStatsAsync(DateTime now, CancellationToken ct = default);
    Task<List<(DateOnly Day, long AmountInPaise, int Count)>> RevenueByDayAsync(DateTime from, CancellationToken ct = default);
    Task<List<(string PlanName, int Count)>> ActiveSubscriptionsByPlanAsync(DateTime now, CancellationToken ct = default);
    Task<List<AdminAuditLog>> ListAuditAsync(int take, CancellationToken ct = default);
    void AddAudit(AdminAuditLog entry);
}
