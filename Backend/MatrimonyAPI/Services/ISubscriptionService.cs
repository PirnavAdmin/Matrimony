// Module owner: Pavitra Kotyada
// Read-only view of a user's plan. Subscriptions are CREATED only by Common's PlanAccessService.

using MatrimonyAPI.DTOs.Plans;

namespace MatrimonyAPI.Services;

public interface ISubscriptionService
{
    Task<MySubscriptionDto> GetMineAsync(int userId);
    Task<List<SubscriptionHistoryDto>> GetHistoryAsync(int userId);
}
