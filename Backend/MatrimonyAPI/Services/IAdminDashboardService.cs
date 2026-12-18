using MatrimonyAPI.DTOs.Admin;

namespace MatrimonyAPI.Services;

// Contract for the admin dashboard numbers.
public interface IAdminDashboardService
{
    Task<DashboardDto> GetDashboardAsync();
}
