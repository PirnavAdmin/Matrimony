using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/interests/contact")]
[Authorize(Roles = Roles.User)]
public class ContactController : ServiceResultControllerBase
{
    private readonly IContactService _contactService;

    public ContactController(IContactService contactService)
    {
        _contactService = contactService;
    }

    [HttpGet("{userId:int}")]
    public async Task<IActionResult> GetContact(int userId)
    {
        var result = await _contactService.GetContactAsync(User.GetUserId(), userId);
        return ToActionResult(result);
    }
}
