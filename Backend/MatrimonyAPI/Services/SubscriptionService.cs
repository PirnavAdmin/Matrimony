// Module owner: Pavitra Kotyada
// SubscriptionService only READS. It never creates or changes a subscription.

using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Plans;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class SubscriptionService : ISubscriptionService
{
    private readonly AppDbContext _db;
    private readonly IPlanAccessService _planAccess;

    public SubscriptionService(AppDbContext db, IPlanAccessService planAccess)
    {
        _db = db;
        _planAccess = planAccess;
    }

    public async Task<MySubscriptionDto> GetMineAsync(int userId)
    {
        var current = await _planAccess.GetCurrentPlanAsync(userId);
        var sent = await _planAccess.CountInterestsSentThisMonthAsync(userId);

        // null limit = unlimited, so "left" is null too. Never show a negative number.
        int? left = current.Plan.InterestsPerMonth.HasValue
            ? Math.Max(0, current.Plan.InterestsPerMonth.Value - sent)
            : null;

        var result = new MySubscriptionDto
        {
            Plan = PlanService.ToDto(current.Plan),
            InterestsSentThisMonth = sent,
            InterestsLeftThisMonth = left
        };

        if (current.Subscription != null)
        {
            result.Subscription = new SubscriptionInfoDto
            {
                SubscriptionId = current.Subscription.SubscriptionId,
                StartUtc = current.Subscription.StartUtc,
                EndUtc = current.Subscription.EndUtc,
                Status = current.Subscription.Status
            };
        }

        return result;
    }

    public async Task<List<SubscriptionHistoryDto>> GetHistoryAsync(int userId)
    {
        return await _db.Subscriptions.AsNoTracking()
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.StartUtc).ThenByDescending(s => s.SubscriptionId)
            .Select(s => new SubscriptionHistoryDto
            {
                SubscriptionId = s.SubscriptionId,
                PlanName = s.Plan.Name,
                StartUtc = s.StartUtc,
                EndUtc = s.EndUtc,
                Status = s.Status,
                CancelledReason = s.CancelledReason,
                PaymentReference = s.Payment != null ? s.Payment.Reference : null
            })
            .ToListAsync();
    }
}
