// Module owner: Pavitra Kotyada
// StaffTicketsController = the support queue. Support and Admin may use it; members get 403.

using MatrimonyAPI.DTOs.Tickets;
using MatrimonyAPI.Extensions;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

[ApiController]
[Route("api/staff/tickets")]
[Authorize(Roles = Roles.Staff)]
public class StaffTicketsController : ControllerBase
{
    private readonly ITicketService _ticketService;

    public StaffTicketsController(ITicketService ticketService)
    {
        _ticketService = ticketService;
    }

    // GET /api/staff/tickets?status=&category=&assignedToMe=false&pageNumber=1&pageSize=20
    [HttpGet]
    public async Task<IActionResult> GetList(
        [FromQuery] string? status,
        [FromQuery] string? category,
        [FromQuery] bool assignedToMe = false,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20)
    {
        var page = await _ticketService.GetStaffListAsync(User.GetUserId(), status, category, assignedToMe, pageNumber, pageSize);
        return Ok(page);
    }

    // GET /api/staff/tickets/5
    [HttpGet("{ticketId:int}")]
    public async Task<IActionResult> GetById(int ticketId)
    {
        var result = await _ticketService.GetForStaffAsync(ticketId);
        return this.ToActionResult(result);
    }

    // POST /api/staff/tickets/5/messages  (an Open ticket becomes InProgress)
    [HttpPost("{ticketId:int}/messages")]
    public async Task<IActionResult> Reply(int ticketId, [FromBody] TicketReplyRequestDto dto)
    {
        var result = await _ticketService.StaffReplyAsync(User.GetUserId(), ticketId, dto);
        return this.ToActionResult(result, StatusCodes.Status201Created);
    }

    // PUT /api/staff/tickets/5/status
    [HttpPut("{ticketId:int}/status")]
    public async Task<IActionResult> SetStatus(int ticketId, [FromBody] TicketStatusRequestDto dto)
    {
        var result = await _ticketService.SetStatusAsync(ticketId, dto.Status);
        return this.ToActionResult(result);
    }

    // PUT /api/staff/tickets/5/assign-to-me
    [HttpPut("{ticketId:int}/assign-to-me")]
    public async Task<IActionResult> AssignToMe(int ticketId)
    {
        var result = await _ticketService.AssignToMeAsync(User.GetUserId(), ticketId);
        return this.ToActionResult(result);
    }
}
