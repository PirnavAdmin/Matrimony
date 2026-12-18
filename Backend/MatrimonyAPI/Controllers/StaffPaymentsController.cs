using MatrimonyAPI.DTOs.Payments;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/staff/payments")]
[Authorize(Roles = Roles.Staff)]
public class StaffPaymentsController : ServiceResultControllerBase
{
    private readonly IPaymentService _paymentService;

    public StaffPaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    // GET /api/staff/payments?status=Failed&search=ravi&pageNumber=1&pageSize=20
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] StaffPaymentFilterDto filter)
    {
        var result = await _paymentService.GetStaffListAsync(filter);
        return ToActionResult(result);
    }

    // PUT /api/staff/payments/5/resolve  body { "note": "..." }
    [HttpPut("{paymentId:int}/resolve")]
    public async Task<IActionResult> Resolve(int paymentId, [FromBody] ResolvePaymentDto dto)
    {
        var result = await _paymentService.ResolveAsync(User.GetUserId(), paymentId, dto);
        return ToActionResult(result);
    }
}
