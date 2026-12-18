// Module owner: Pavitra Kotyada
// AdminPlansController = only an Admin may list, add or edit plans (Support gets 403).

using MatrimonyAPI.DTOs.Plans;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/admin/plans")]
[Authorize(Roles = Roles.Admin)]
public class AdminPlansController : ControllerBase
{
    private readonly IPlanService _planService;

    public AdminPlansController(IPlanService planService)
    {
        _planService = planService;
    }

    // GET /api/admin/plans  (includes inactive plans)
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        return Ok(await _planService.GetAllPlansAsync());
    }

    // POST /api/admin/plans
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] PlanRequestDto dto)
    {
        var result = await _planService.CreateAsync(dto);
        return this.ToActionResult(result, StatusCodes.Status201Created);
    }

    // PUT /api/admin/plans/2
    [HttpPut("{planId:int}")]
    public async Task<IActionResult> Update(int planId, [FromBody] PlanRequestDto dto)
    {
        var result = await _planService.UpdateAsync(planId, dto);
        return this.ToActionResult(result);
    }
}
