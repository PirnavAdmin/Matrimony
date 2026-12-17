using MatrimonyAPI.DTOs.Interests;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface IInterestService
{
    Task<ServiceResult<InterestResponseDto>> SendAsync(int senderUserId, SendInterestRequestDto dto);
    Task<ServiceResult<List<InterestResponseDto>>> GetReceivedAsync(int userId, string? status);
    Task<ServiceResult<List<InterestResponseDto>>> GetSentAsync(int userId, string? status);
    Task<ServiceResult<InterestResponseDto>> AcceptAsync(int userId, int interestId);
    Task<ServiceResult<InterestResponseDto>> RejectAsync(int userId, int interestId);
}
