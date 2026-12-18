// Module owner: Pavitra Kotyada
// Plans are rows in the Plans table. Everyone can read the active ones; only an Admin changes them.

using MatrimonyAPI.DTOs.Plans;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface IPlanService
{
    Task<List<PlanDto>> GetActivePlansAsync();   // public page
    Task<List<PlanDto>> GetAllPlansAsync();      // Admin: includes inactive plans
    Task<ServiceResult<PlanDto>> CreateAsync(PlanRequestDto dto);
    Task<ServiceResult<PlanDto>> UpdateAsync(int planId, PlanRequestDto dto);
}
