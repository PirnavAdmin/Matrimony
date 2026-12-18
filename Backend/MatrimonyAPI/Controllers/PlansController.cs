// Module owner: Pavitra Kotyada
// PlansController = the public price list. Anyone (even without logging in) may read it.

using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/plans")]
[AllowAnonymous]
public class PlansController : ControllerBase
{
    private readonly IPlanService _planService;

    public PlansController(IPlanService planService)
    {
        _planService = planService;
    }

    // GET /api/plans
    [HttpGet]
    public async Task<IActionResult> GetActivePlans()
    {
        return Ok(await _planService.GetActivePlansAsync());
    }
}
