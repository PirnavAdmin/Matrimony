using MatrimonyAPI.DTOs.Interests;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/interests")]
[Authorize(Roles = Roles.User)] // only members (not Support/Admin) use interests
public class InterestsController : ControllerBase
{
    private readonly IInterestService _interestService;

    public InterestsController(IInterestService interestService)
    {
        _interestService = interestService;
    }

    // POST /api/interests  -> 201
    [HttpPost]
    public async Task<IActionResult> Send([FromBody] SendInterestRequestDto dto)
    {
        var result = await _interestService.SendAsync(User.GetUserId(), dto);
        return ToActionResult(result, successStatusCode: 201);
    }

    // GET /api/interests/received?status=Pending
    [HttpGet("received")]
    public async Task<IActionResult> GetReceived([FromQuery] string? status)
    {
        var result = await _interestService.GetReceivedAsync(User.GetUserId(), status);
        return ToActionResult(result);
    }

    // GET /api/interests/sent?status=
    [HttpGet("sent")]
    public async Task<IActionResult> GetSent([FromQuery] string? status)
    {
        var result = await _interestService.GetSentAsync(User.GetUserId(), status);
        return ToActionResult(result);
    }

    // PUT /api/interests/3/accept
    [HttpPut("{interestId:int}/accept")]
    public async Task<IActionResult> Accept(int interestId)
    {
        var result = await _interestService.AcceptAsync(User.GetUserId(), interestId);
        return ToActionResult(result);
    }

    // PUT /api/interests/3/reject
    [HttpPut("{interestId:int}/reject")]
    public async Task<IActionResult> Reject(int interestId)
    {
        var result = await _interestService.RejectAsync(User.GetUserId(), interestId);
        return ToActionResult(result);
    }

    // Turns a ServiceResult into the matching HTTP response.
    private IActionResult ToActionResult<T>(ServiceResult<T> result, int successStatusCode = 200)
    {
        return result.Status switch
        {
            ServiceStatus.Success => StatusCode(successStatusCode, result.Data),
            ServiceStatus.BadRequest => BadRequest(new { message = result.Message }),
            ServiceStatus.UpgradeRequired => StatusCode(402, new { message = result.Message }),
            ServiceStatus.Forbidden => StatusCode(403, new { message = result.Message }),
            ServiceStatus.NotFound => NotFound(new { message = result.Message }),
            ServiceStatus.Conflict => Conflict(new { message = result.Message }),
            _ => StatusCode(500, new { message = result.Message })
        };
    }
}
