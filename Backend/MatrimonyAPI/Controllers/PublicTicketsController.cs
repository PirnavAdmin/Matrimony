// Module owner: Pavitra Kotyada
// PublicTicketsController = support for people who cannot log in (locked out, forgot password).
// No token is needed: [AllowAnonymous].

using MatrimonyAPI.DTOs.Tickets;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/public/tickets")]
[AllowAnonymous]
public class PublicTicketsController : ControllerBase
{
    private readonly ITicketService _ticketService;

    public PublicTicketsController(ITicketService ticketService)
    {
        _ticketService = ticketService;
    }

    // POST /api/public/tickets  -> reference + access code (429 after 3 per email per hour)
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePublicTicketRequestDto dto)
    {
        var result = await _ticketService.CreatePublicAsync(dto);
        return this.ToActionResult(result, StatusCodes.Status201Created);
    }

    // POST /api/public/tickets/lookup  -> the ticket and its messages, or 404
    [HttpPost("lookup")]
    public async Task<IActionResult> Lookup([FromBody] PublicTicketLookupRequestDto dto)
    {
        var result = await _ticketService.PublicLookupAsync(dto);
        return this.ToActionResult(result);
    }

    // POST /api/public/tickets/reply
    [HttpPost("reply")]
    public async Task<IActionResult> Reply([FromBody] PublicTicketReplyRequestDto dto)
    {
        var result = await _ticketService.PublicReplyAsync(dto);
        return this.ToActionResult(result, StatusCodes.Status201Created);
    }
}
