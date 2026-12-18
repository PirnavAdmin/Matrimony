using MatrimonyAPI.DTOs.Admin;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

// Admin-only endpoints. [Authorize(Roles = Roles.Admin)] means: a valid token AND role "Admin".
// Without a token -> 401. Logged in as User or Support -> 403.
[ApiController]
[Route("api/admin")]
[Authorize(Roles = Roles.Admin)]
public class AdminUsersController : ControllerBase
{
    private readonly IAdminUserService _users;
    private readonly IAdminDashboardService _dashboard;

    public AdminUsersController(IAdminUserService users, IAdminDashboardService dashboard)
    {
        _users = users;
        _dashboard = dashboard;
    }

    // GET /api/admin/dashboard
    [HttpGet("dashboard")]
    [ProducesResponseType(typeof(DashboardDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Dashboard()
    {
        return Ok(await _dashboard.GetDashboardAsync());
    }

    // GET /api/admin/users?search=&role=&status=&pageNumber=1&pageSize=20
    [HttpGet("users")]
    [ProducesResponseType(typeof(PagedUsersDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetUsers(
        [FromQuery] string? search, [FromQuery] string? role, [FromQuery] string? status,
        [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20)
    {
        return this.ToResponse(await _users.GetUsersAsync(search, role, status, pageNumber, pageSize));
    }

    // PUT /api/admin/users/{userId}/block
    [HttpPut("users/{userId:int}/block")]
    [ProducesResponseType(typeof(UserSummaryDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Block(int userId)
    {
        // The admin's own id comes from the token, never from the request.
        return this.ToResponse(await _users.BlockAsync(User.GetUserId(), userId));
    }

    // PUT /api/admin/users/{userId}/unblock
    [HttpPut("users/{userId:int}/unblock")]
    [ProducesResponseType(typeof(UserSummaryDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Unblock(int userId)
    {
        return this.ToResponse(await _users.UnblockAsync(userId));
    }

    // PUT /api/admin/users/{userId}/role   body: { "role": "Support" }
    [HttpPut("users/{userId:int}/role")]
    [ProducesResponseType(typeof(UserSummaryDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ChangeRole(int userId, [FromBody] ChangeRoleRequestDto request)
    {
        return this.ToResponse(await _users.ChangeRoleAsync(User.GetUserId(), userId, request));
    }

    // POST /api/admin/staff   body: { fullName, email, password }
    [HttpPost("staff")]
    [ProducesResponseType(typeof(UserSummaryDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateStaff([FromBody] CreateStaffRequestDto request)
    {
        return this.ToResponse(await _users.CreateStaffAsync(request), StatusCodes.Status201Created);
    }
}
