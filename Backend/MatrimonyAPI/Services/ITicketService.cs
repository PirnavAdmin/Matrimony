// Module owner: Pavitra Kotyada
// Everything about support tickets: for members, for people who cannot log in, and for staff.

using MatrimonyAPI.DTOs.Tickets;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface ITicketService
{
    // ----- logged-in member -----
    Task<ServiceResult<TicketDetailDto>> CreateAsync(int userId, CreateTicketRequestDto dto);
    Task<List<TicketSummaryDto>> GetMineAsync(int userId);
    Task<ServiceResult<TicketDetailDto>> GetForUserAsync(int userId, int ticketId);
    Task<ServiceResult<TicketMessageDto>> UserReplyAsync(int userId, int ticketId, TicketReplyRequestDto dto);

    // ----- not logged in (public) -----
    Task<ServiceResult<PublicTicketCreatedDto>> CreatePublicAsync(CreatePublicTicketRequestDto dto);
    Task<ServiceResult<TicketDetailDto>> PublicLookupAsync(PublicTicketLookupRequestDto dto);
    Task<ServiceResult<TicketMessageDto>> PublicReplyAsync(PublicTicketReplyRequestDto dto);

    // ----- Support / Admin -----
    Task<TicketPageDto> GetStaffListAsync(int staffUserId, string? status, string? category, bool assignedToMe, int pageNumber, int pageSize);
    Task<ServiceResult<TicketDetailDto>> GetForStaffAsync(int ticketId);
    Task<ServiceResult<TicketMessageDto>> StaffReplyAsync(int staffUserId, int ticketId, TicketReplyRequestDto dto);
    Task<ServiceResult<TicketSummaryDto>> SetStatusAsync(int ticketId, string status);
    Task<ServiceResult<TicketSummaryDto>> AssignToMeAsync(int staffUserId, int ticketId);
}
