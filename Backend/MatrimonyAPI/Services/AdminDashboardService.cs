using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Admin;
using MatrimonyAPI.Helpers;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

// Counts and sums for the admin dashboard. Read-only: nothing is changed here.
public class AdminDashboardService : IAdminDashboardService
{
    private readonly AppDbContext _context;

    public AdminDashboardService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardDto> GetDashboardAsync()
    {
        var now = DateTime.UtcNow;
        // First moment of the current month (UTC).
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        var members = _context.Users.AsNoTracking().Where(u => u.Role == Roles.User);

        var totalUsers = await members.CountAsync();
        var newUsers = await members.CountAsync(u => u.CreatedAt >= monthStart);
        var blocked = await members.CountAsync(u => u.IsBlocked);

        // Active paid subscriptions grouped by plan name.
        var counts = await _context.Subscriptions.AsNoTracking()
            .Where(s => s.Status == "Active" && s.EndUtc > now)
            .GroupBy(s => s.Plan.Name)
            .Select(g => new { Plan = g.Key, Count = g.Count() })
            .ToListAsync();

        // Show every paid plan, even with 0 subscribers.
        var paidPlanNames = await _context.Plans.AsNoTracking()
            .Where(p => !p.IsFree)
            .OrderBy(p => p.SortOrder)
            .Select(p => p.Name)
            .ToListAsync();

        var byPlan = paidPlanNames
            .Select(name => new PlanCountDto
            {
                Plan = name,
                Count = counts.FirstOrDefault(c => c.Plan == name)?.Count ?? 0
            })
            .ToList();

        // Revenue: only payments with Status "Success" (refunded ones are left out).
        var success = _context.Payments.AsNoTracking().Where(p => p.Status == "Success");
        var revenueTotal = await success.SumAsync(p => (decimal?)p.AmountInr) ?? 0m;
        var revenueMonth = await success
            .Where(p => (p.CompletedAt ?? p.CreatedAt) >= monthStart)
            .SumAsync(p => (decimal?)p.AmountInr) ?? 0m;

        var failedThisMonth = await _context.Payments
            .CountAsync(p => p.Status == "Failed" && p.CreatedAt >= monthStart);

        var openTickets = await _context.SupportTickets.CountAsync(t => t.Status == "Open");
        var inProgress = await _context.SupportTickets.CountAsync(t => t.Status == "InProgress");

        return new DashboardDto
        {
            TotalUsers = totalUsers,
            NewUsersThisMonth = newUsers,
            BlockedUsers = blocked,
            ActiveSubscriptionsByPlan = byPlan,
            RevenueThisMonthInr = revenueMonth,
            RevenueTotalInr = revenueTotal,
            FailedPaymentsThisMonth = failedThisMonth,
            OpenTickets = openTickets,
            InProgressTickets = inProgress
        };
    }
}
