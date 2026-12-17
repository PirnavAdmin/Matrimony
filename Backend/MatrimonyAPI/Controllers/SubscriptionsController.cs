// Module owner: Pavitra Kotyada
// SubscriptionsController = "what plan am I on?" (read only). Buying is in Praveen's payments module.

using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/subscriptions")]
[Authorize(Roles = Roles.User)]
public class SubscriptionsController : ControllerBase
{
    private readonly ISubscriptionService _subscriptionService;

    public SubscriptionsController(ISubscriptionService subscriptionService)
    {
        _subscriptionService = subscriptionService;
    }

    // GET /api/subscriptions/me
    [HttpGet("me")]
    public async Task<IActionResult> GetMine()
    {
        return Ok(await _subscriptionService.GetMineAsync(User.GetUserId()));
    }

    // GET /api/subscriptions/me/history
    [HttpGet("me/history")]
    public async Task<IActionResult> GetHistory()
    {
        return Ok(await _subscriptionService.GetHistoryAsync(User.GetUserId()));
    }
}
