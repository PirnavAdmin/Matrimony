using MatrimonyAPI.DTOs.Admin;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

// Contract for managing users (Admin) and looking them up / unlocking them (Admin + Support).
public interface IAdminUserService
{
    Task<ServiceResult<PagedUsersDto>> GetUsersAsync(string? search, string? role, string? status, int pageNumber, int pageSize);
    Task<ServiceResult<UserSummaryDto>> BlockAsync(int adminId, int userId);
    Task<ServiceResult<UserSummaryDto>> UnblockAsync(int userId);
    Task<ServiceResult<UserSummaryDto>> ChangeRoleAsync(int adminId, int userId, ChangeRoleRequestDto request);
    Task<ServiceResult<UserSummaryDto>> CreateStaffAsync(CreateStaffRequestDto request);
    Task<ServiceResult<StaffUserDetailDto>> GetUserDetailAsync(int userId);
    Task<ServiceResult<string>> UnlockAsync(int userId);
}
