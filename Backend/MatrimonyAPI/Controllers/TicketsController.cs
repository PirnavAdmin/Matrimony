// Module owner: Pavitra Kotyada
// TicketsController = a logged-in member's own support tickets.

using MatrimonyAPI.DTOs.Tickets;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/tickets")]
[Authorize(Roles = Roles.User)]
public class TicketsController : ControllerBase
{
    private readonly ITicketService _ticketService;

    public TicketsController(ITicketService ticketService)
    {
        _ticketService = ticketService;
    }

    // POST /api/tickets
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTicketRequestDto dto)
    {
        var result = await _ticketService.CreateAsync(User.GetUserId(), dto);
        return this.ToActionResult(result, StatusCodes.Status201Created);
    }

    // GET /api/tickets/mine
    [HttpGet("mine")]
    public async Task<IActionResult> GetMine()
    {
        return Ok(await _ticketService.GetMineAsync(User.GetUserId()));
    }

    // GET /api/tickets/5  (403 when the ticket is someone else's)
    [HttpGet("{ticketId:int}")]
    public async Task<IActionResult> GetById(int ticketId)
    {
        var result = await _ticketService.GetForUserAsync(User.GetUserId(), ticketId);
        return this.ToActionResult(result);
    }

    // POST /api/tickets/5/messages
    [HttpPost("{ticketId:int}/messages")]
    public async Task<IActionResult> Reply(int ticketId, [FromBody] TicketReplyRequestDto dto)
    {
        var result = await _ticketService.UserReplyAsync(User.GetUserId(), ticketId, dto);
        return this.ToActionResult(result, StatusCodes.Status201Created);
    }
}
