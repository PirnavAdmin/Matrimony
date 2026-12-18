using MatrimonyAPI.DTOs.Payments;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/admin/payments")]
[Authorize(Roles = Roles.Admin)]
public class AdminPaymentsController : ServiceResultControllerBase
{
    private readonly IPaymentService _paymentService;

    public AdminPaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    // PUT /api/admin/payments/5/refund  body { "note": "optional" }
    [HttpPut("{paymentId:int}/refund")]
    public async Task<IActionResult> Refund(int paymentId, [FromBody] RefundPaymentDto? dto)
    {
        var result = await _paymentService.RefundAsync(User.GetUserId(), paymentId, dto ?? new RefundPaymentDto());
        return ToActionResult(result);
    }
}
