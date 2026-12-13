using MatrimonyAPI.Data;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class PlanAccessService : IPlanAccessService
{
    private const string Active = "Active";
    private const string Cancelled = "Cancelled";

    private readonly AppDbContext _context;

    public PlanAccessService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Plan> GetFreePlanAsync()
    {
        return await _context.Plans.FirstAsync(p => p.IsFree);
    }

    public async Task<CurrentPlanInfo> GetCurrentPlanAsync(int userId)
    {
        var now = DateTime.UtcNow;

        // Latest active subscription that has not ended yet.
        var subscription = await _context.Subscriptions
            .Include(s => s.Plan)
            .Where(s => s.UserId == userId && s.Status == Active && s.EndUtc > now)
            .OrderByDescending(s => s.EndUtc)
            .FirstOrDefaultAsync();

        if (subscription == null)
        {
            return new CurrentPlanInfo { Plan = await GetFreePlanAsync(), Subscription = null };
        }

        return new CurrentPlanInfo { Plan = subscription.Plan, Subscription = subscription };
    }

    public async Task<int> CountInterestsSentThisMonthAsync(int userId)
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        return await _context.InterestRequests
            .CountAsync(i => i.SenderId == userId && i.SentAt >= monthStart);
    }

    public async Task<string?> CheckCanBuyAsync(int userId, Plan plan)
    {
        if (plan.IsFree)
        {
            return "The Free plan cannot be bought.";
        }

        if (!plan.IsActive)
        {
            return "This plan is not available.";
        }

        var current = await GetCurrentPlanAsync(userId);

        // Buying a cheaper plan while a more expensive one is active would lose paid days.
        if (current.Subscription != null
            && current.Plan.PlanId != plan.PlanId
            && plan.PriceInr < current.Plan.PriceInr)
        {
            return $"You already have {current.Plan.Name} until {current.Subscription.EndUtc:dd MMM yyyy}.";
        }

        return null;
    }

    public async Task<Subscription> ActivatePlanAsync(Payment payment)
    {
        var plan = payment.Plan ?? await _context.Plans.FirstAsync(p => p.PlanId == payment.PlanId);
        var now = DateTime.UtcNow;
        var current = await GetCurrentPlanAsync(payment.UserId);

        // Rule 1: same plan already active -> add the new days to the end.
        if (current.Subscription != null && current.Plan.PlanId == plan.PlanId)
        {
            current.Subscription.EndUtc = current.Subscription.EndUtc.AddDays(plan.DurationDays);
            return current.Subscription;
        }

        // Rule 2: a different (higher) plan is active -> stop it now; the new one starts now.
        if (current.Subscription != null)
        {
            current.Subscription.Status = Cancelled;
            current.Subscription.CancelledReason = "Upgraded";
        }

        // Rule 3: start a new subscription now.
        var subscription = new Subscription
        {
            UserId = payment.UserId,
            PlanId = plan.PlanId,
            Payment = payment, // links by navigation, works before the payment has an id
            StartUtc = now,
            EndUtc = now.AddDays(plan.DurationDays),
            Status = Active,
            CreatedAt = now
        };

        _context.Subscriptions.Add(subscription);
        return subscription;
    }

    public async Task CancelForPaymentAsync(int paymentId, string reason)
    {
        var subscription = await _context.Subscriptions
            .FirstOrDefaultAsync(s => s.PaymentId == paymentId && s.Status == Active);

        if (subscription != null)
        {
            subscription.Status = Cancelled;
            subscription.CancelledReason = reason;
        }
    }
}
