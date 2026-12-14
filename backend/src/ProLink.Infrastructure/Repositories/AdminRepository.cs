using Microsoft.EntityFrameworkCore;
using ProLink.Application.Interfaces;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;
using ProLink.Infrastructure.Data;

namespace ProLink.Infrastructure.Repositories;

/// <summary>Admin read models. Every figure is computed from database rows — nothing is estimated.</summary>
public sealed class AdminRepository(AppDbContext db) : IAdminRepository
{
    public async Task<(List<AdminUserRow> Items, int Total)> ListUsersAsync(string? search, int page, int pageSize,
        DateTime now, CancellationToken ct = default)
    {
        var query = db.Users.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(u => u.NormalizedEmail.Contains(term.ToUpperInvariant()) || u.Email.ToLower().Contains(term)
                                     || (u.Profile != null && u.Profile.FullName.ToLower().Contains(term)));
        }

        var total = await query.CountAsync(ct);
        var users = await query.OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(u => new
            {
                u.Id, u.Email, FullName = u.Profile != null ? u.Profile.FullName : u.Email, u.AccountType, u.Role,
                u.CreatedAt, u.LastLoginAt,
                Current = u.Subscriptions
                    .Where(s => s.Status == SubscriptionStatus.Active && s.StartsAt <= now && s.ExpiresAt > now)
                    .OrderByDescending(s => s.ExpiresAt)
                    .Select(s => new { PlanName = s.Plan!.Name, s.Status, s.ExpiresAt })
                    .FirstOrDefault()
            })
            .ToListAsync(ct);

        return (users.Select(u => new AdminUserRow(u.Id, u.Email, u.FullName, u.AccountType, u.Role, u.CreatedAt,
            u.LastLoginAt, u.Current?.PlanName, u.Current?.Status, u.Current?.ExpiresAt)).ToList(), total);
    }

    public async Task<(List<AdminSubscriptionRow> Items, int Total)> ListSubscriptionsAsync(SubscriptionStatus? status,
        string? view, string? search, int page, int pageSize, DateTime now, CancellationToken ct = default)
    {
        var query = db.Subscriptions.AsNoTracking().AsQueryable();
        if (status is { } st) query = query.Where(s => s.Status == st);
        query = view switch
        {
            // Renewals: periods paid for as a renewal of an existing plan.
            "renewals" => query.Where(s => db.Payments.Any(p => p.SubscriptionId == s.Id && p.Purpose == "renewal")),
            "cancellations" => query.Where(s => s.CancelledAt != null),
            "expiring" => query.Where(s => s.Status == SubscriptionStatus.Active && s.ExpiresAt > now && s.ExpiresAt <= now.AddDays(7)),
            _ => query
        };
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(s => s.User!.Email.ToLower().Contains(term));
        }

        var total = await query.CountAsync(ct);
        var rows = await query.OrderByDescending(s => s.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(s => new AdminSubscriptionRow(s.Id, s.UserId, s.User!.Email, s.Plan!.Code, s.Plan.Name, s.Status,
                s.StartsAt, s.ExpiresAt, s.CancelledAt, s.CancelReason, s.SuspendedAt, s.SuspendedReason, s.CreatedAt))
            .ToListAsync(ct);
        return (rows, total);
    }

    public async Task<(List<AdminPaymentRow> Items, int Total)> ListPaymentsAsync(PaymentStatus? status, string? search,
        int page, int pageSize, CancellationToken ct = default)
    {
        var query = db.Payments.AsNoTracking().AsQueryable();
        if (status is { } st) query = query.Where(p => p.Status == st);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(p => p.User!.Email.ToLower().Contains(term) || p.RazorpayOrderId.ToLower().Contains(term)
                                     || (p.RazorpayPaymentId != null && p.RazorpayPaymentId.ToLower().Contains(term)));
        }

        var total = await query.CountAsync(ct);
        var rows = await query.OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(p => new AdminPaymentRow(p.Id, p.UserId, p.User!.Email, p.Plan!.Name, p.AmountInPaise, p.Currency,
                p.Status, p.Purpose, p.RazorpayOrderId, p.RazorpayPaymentId, p.ReceiptNumber, p.FailureReason,
                p.CreatedAt, p.PaidAt))
            .ToListAsync(ct);
        return (rows, total);
    }

    public async Task<AdminStatsRow> GetStatsAsync(DateTime now, CancellationToken ct = default)
    {
        var since = now.AddDays(-30);
        var totalUsers = await db.Users.CountAsync(ct);
        var businessUsers = await db.Users.CountAsync(u => u.AccountType == AccountType.Business, ct);
        var active = db.Subscriptions.Where(s => s.Status == SubscriptionStatus.Active && s.StartsAt <= now && s.ExpiresAt > now);
        var activeCount = await active.CountAsync(ct);
        var paidUsers = await active.Select(s => s.UserId).Distinct().CountAsync(ct);
        // Summed client-side: SQLite (tests) cannot SUM a 64-bit column inside a GROUP-less projection reliably.
        var captured = await db.Payments.AsNoTracking().Where(p => p.Status == PaymentStatus.Captured)
            .Select(p => new { p.AmountInPaise, p.PaidAt }).ToListAsync(ct);
        var failed = await db.Payments.CountAsync(p => p.Status == PaymentStatus.Failed && p.CreatedAt >= since, ct);
        var views = await db.ProfileAnalyticsEvents.CountAsync(e => e.EventType == ProfileEventType.ProfileView, ct);
        var direct = await db.ProfileAnalyticsEvents.CountAsync(e => e.EventType == ProfileEventType.DirectOpen, ct);
        var bizScans = await db.BusinessAnalyticsEvents.CountAsync(e => e.Type == BusinessEventType.QrScan, ct);
        var profiles = await db.ProfileModes.CountAsync(ct);
        var businesses = await db.Businesses.CountAsync(ct);

        return new AdminStatsRow(totalUsers, totalUsers - businessUsers, businessUsers, activeCount, paidUsers,
            captured.Sum(p => p.AmountInPaise), captured.Where(p => p.PaidAt >= since).Sum(p => p.AmountInPaise),
            failed, views, direct, bizScans, profiles, businesses);
    }

    public async Task<List<(DateOnly Day, long AmountInPaise, int Count)>> RevenueByDayAsync(DateTime from, CancellationToken ct = default)
    {
        var rows = await db.Payments.AsNoTracking()
            .Where(p => p.Status == PaymentStatus.Captured && p.PaidAt >= from)
            .Select(p => new { p.PaidAt, p.AmountInPaise })
            .ToListAsync(ct);
        return rows.GroupBy(r => DateOnly.FromDateTime(r.PaidAt!.Value))
            .OrderBy(g => g.Key)
            .Select(g => (g.Key, g.Sum(x => x.AmountInPaise), g.Count()))
            .ToList();
    }

    public async Task<List<(string PlanName, int Count)>> ActiveSubscriptionsByPlanAsync(DateTime now, CancellationToken ct = default)
    {
        var rows = await db.Subscriptions.AsNoTracking()
            .Where(s => s.Status == SubscriptionStatus.Active && s.StartsAt <= now && s.ExpiresAt > now)
            .GroupBy(s => s.Plan!.Name)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToListAsync(ct);
        return rows.Select(r => (r.Key, r.Count)).OrderByDescending(r => r.Count).ToList();
    }

    public Task<List<AdminAuditLog>> ListAuditAsync(int take, CancellationToken ct = default) =>
        db.AdminAuditLogs.AsNoTracking().OrderByDescending(a => a.CreatedAt).Take(take).ToListAsync(ct);

    public void AddAudit(AdminAuditLog entry) => db.AdminAuditLogs.Add(entry);
}
