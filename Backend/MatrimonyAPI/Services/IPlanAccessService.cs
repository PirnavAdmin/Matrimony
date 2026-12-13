using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;

namespace MatrimonyAPI.Services;

// Shared by every module that needs to know "what can this user do?".
// It is the ONLY code that creates or cancels subscriptions.
// Activate/Cancel only change tracked entities: the caller saves with ONE SaveChangesAsync,
// so the payment and the subscription are stored together (or not at all).
public interface IPlanAccessService
{
    Task<Plan> GetFreePlanAsync();

    Task<CurrentPlanInfo> GetCurrentPlanAsync(int userId);

    // Interests this user sent since the 1st of the current month (UTC).
    Task<int> CountInterestsSentThisMonthAsync(int userId);

    // Null when the user may buy this plan; otherwise the message to show.
    Task<string?> CheckCanBuyAsync(int userId, Plan plan);

    // Applies the buying rules (extend same plan / replace with a higher plan / start new).
    Task<Subscription> ActivatePlanAsync(Payment payment);

    // Cancels the subscription created by this payment, if it is still active.
    Task CancelForPaymentAsync(int paymentId, string reason);
}
