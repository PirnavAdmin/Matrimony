// Module owner: Pavitra Kotyada (Profile Management)
// ProfilesController = the HTTP endpoints for profiles. It stays thin:
// read the request, call the service, convert the ServiceResult to an HTTP status.

using MatrimonyAPI.DTOs.Profile;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/profiles")]
[Authorize(Roles = Roles.User)] // only members (role User) may use profiles; Support/Admin get 403
public class ProfilesController : ControllerBase
{
    private readonly IProfileService _profileService;
    private readonly IProfileViewService _profileViewService;

    public ProfilesController(IProfileService profileService, IProfileViewService profileViewService)
    {
        _profileService = profileService;
        _profileViewService = profileViewService;
    }

    // GET /api/profiles/me
    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile()
    {
        var result = await _profileService.GetMyProfileAsync(User.GetUserId());
        return ToActionResult(result);
    }

    // POST /api/profiles
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProfileRequestDto dto)
    {
        var result = await _profileService.CreateAsync(User.GetUserId(), dto);
        if (!result.IsSuccess)
            return ToActionResult(result);

        // 201 Created + a Location header that points to GET api/profiles/{id}.
        return CreatedAtAction(nameof(GetById), new { profileId = result.Data!.ProfileId }, result.Data);
    }

    // PUT /api/profiles/me
    [HttpPut("me")]
    public async Task<IActionResult> UpdateMyProfile([FromBody] ProfileRequestDto dto)
    {
        var result = await _profileService.UpdateMyProfileAsync(User.GetUserId(), dto);
        return ToActionResult(result);
    }

    // GET /api/profiles/me/viewers  (Gold and Platinum: who looked at my profile)
    [HttpGet("me/viewers")]
    public async Task<IActionResult> GetMyViewers()
    {
        var result = await _profileViewService.GetViewersAsync(User.GetUserId());
        return ToActionResult(result);
    }

    // GET /api/profiles/5
    [HttpGet("{profileId:int}")]
    public async Task<IActionResult> GetById(int profileId)
    {
        var result = await _profileService.GetByIdAsync(profileId, User.GetUserId());
        return ToActionResult(result);
    }

    // POST /api/profiles/me/photo  (multipart/form-data, field name "photo")
    [HttpPost("me/photo")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(2 * 1024 * 1024 + 64 * 1024)] // 2 MB file + a little room for form overhead
    public async Task<IActionResult> UploadPhoto([FromForm] PhotoUploadRequestDto request)
    {
        var result = await _profileService.UploadPhotoAsync(User.GetUserId(), request.Photo);
        return ToActionResult(result);
    }

    // Converts a ServiceResult into the matching HTTP response.
    private IActionResult ToActionResult<T>(ServiceResult<T> result)
    {
        return result.Status switch
        {
            ServiceStatus.Success => Ok(result.Data),
            ServiceStatus.BadRequest => BadRequest(new { message = result.Message }),
            ServiceStatus.UpgradeRequired => StatusCode(StatusCodes.Status402PaymentRequired, new { message = result.Message }),
            ServiceStatus.Forbidden => StatusCode(StatusCodes.Status403Forbidden, new { message = result.Message }),
            ServiceStatus.NotFound => NotFound(new { message = result.Message }),
            ServiceStatus.Conflict => Conflict(new { message = result.Message }),
            _ => StatusCode(StatusCodes.Status500InternalServerError, new { message = "Something went wrong." })
        };
    }
}
