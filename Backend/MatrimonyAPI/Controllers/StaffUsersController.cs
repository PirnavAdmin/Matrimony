using MatrimonyAPI.DTOs.Admin;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

// Endpoints for Support AND Admin (Roles.Staff = "Admin,Support").
[ApiController]
[Route("api/staff/users")]
[Authorize(Roles = Roles.Staff)]
public class StaffUsersController : ControllerBase
{
    private readonly IAdminUserService _users;

    public StaffUsersController(IAdminUserService users)
    {
        _users = users;
    }

    // GET /api/staff/users/{userId}
    [HttpGet("{userId:int}")]
    [ProducesResponseType(typeof(StaffUserDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetUser(int userId)
    {
        return this.ToResponse(await _users.GetUserDetailAsync(userId));
    }

    // POST /api/staff/users/{userId}/unlock
    [HttpPost("{userId:int}/unlock")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Unlock(int userId)
    {
        var result = await _users.UnlockAsync(userId);
        if (!result.IsSuccess)
        {
            return this.ToResponse(result);
        }

        return Ok(new { message = result.Data });
    }
}
