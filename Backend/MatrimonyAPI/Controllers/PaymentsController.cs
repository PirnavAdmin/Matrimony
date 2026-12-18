// Module owner: Tittula Praveen Sai
// A member buys a plan (simulated) and sees their own payments.

using MatrimonyAPI.DTOs.Payments;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/payments")]
[Authorize(Roles = Roles.User)]
public class PaymentsController : ServiceResultControllerBase
{
    private readonly IPaymentService _paymentService;

    public PaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    // POST /api/payments/checkout  -> 200 (status Success or Failed)
    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutRequestDto dto)
    {
        var result = await _paymentService.CheckoutAsync(User.GetUserId(), dto);
        return ToActionResult(result);
    }

    // GET /api/payments/mine
    [HttpGet("mine")]
    public async Task<IActionResult> GetMine()
    {
        var result = await _paymentService.GetMineAsync(User.GetUserId());
        return ToActionResult(result);
    }
}
