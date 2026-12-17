using MatrimonyAPI.DTOs.Interests;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface IContactService
{
    /// <summary>Email and phone of another user, if the caller's plan and an accepted interest allow it.</summary>
    Task<ServiceResult<ContactDetailsDto>> GetContactAsync(int callerUserId, int targetUserId);
}
