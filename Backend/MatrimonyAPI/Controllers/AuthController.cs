using MatrimonyAPI.DTOs.Auth;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

// Controller = receives HTTP requests, calls the service, returns HTTP responses.
// No business logic here.
[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    // POST /api/auth/register
    [HttpPost("register")]
    [ProducesResponseType(typeof(RegisterResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request)
    {
        var result = await _authService.RegisterAsync(request);

        if (result.IsSuccess)
        {
            return StatusCode(StatusCodes.Status201Created, result.Data);
        }

        return ToErrorResponse(result.Status, result.Message);
    }

    // POST /api/auth/login
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status423Locked)]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var result = await _authService.LoginAsync(request);

        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }

        // 401 invalid / 423 locked / 403 blocked. The body has "code" (and lockoutEndUtc when locked).
        return this.ToResponse(result);
    }

    // GET /api/auth/me  (needs a valid token)
    [HttpGet("me")]
    [Authorize] // Without a valid token ASP.NET Core returns 401 automatically.
    [ProducesResponseType(typeof(CurrentUserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Me()
    {
        // The user id comes from the token, never from the request body.
        int userId = User.GetUserId();

        var result = await _authService.GetCurrentUserAsync(userId);

        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }

        return ToErrorResponse(result.Status, result.Message);
    }

    // Turns a failed ServiceResult status into the matching HTTP response.
    private IActionResult ToErrorResponse(ServiceStatus status, string message)
    {
        var body = new { message };

        return status switch
        {
            ServiceStatus.NotFound => NotFound(body),
            ServiceStatus.Conflict => Conflict(body),
            ServiceStatus.Forbidden => StatusCode(StatusCodes.Status403Forbidden, body),
            _ => BadRequest(body)
        };
    }
}
