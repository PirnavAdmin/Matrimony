using MatrimonyAPI.DTOs.Search;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/search")]
[Authorize(Roles = Roles.User)] // a valid JWT token for a member (role User) is required
public class SearchController : ControllerBase
{
    private readonly ISearchService _searchService;

    public SearchController(ISearchService searchService)
    {
        _searchService = searchService;
    }

    // GET /api/search?minAge=22&city=Hyd&pageNumber=1&pageSize=10
    [HttpGet]
    public async Task<IActionResult> Search([FromQuery] SearchFilterDto filter)
    {
        var result = await _searchService.SearchAsync(User.GetUserId(), filter);

        if (result.IsSuccess)
        {
            return Ok(result.Data);
        }

        return result.Status switch
        {
            ServiceStatus.BadRequest => BadRequest(new { message = result.Message }),
            _ => StatusCode(500, new { message = result.Message })
        };
    }
}
