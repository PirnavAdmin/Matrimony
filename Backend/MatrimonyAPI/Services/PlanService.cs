// Module owner: Pavitra Kotyada
// PlanService reads and edits plans. Plans are data (not code), so an Admin can change a
// price or add a new plan without a developer touching the program.

using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Plans;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class PlanService : IPlanService
{
    private readonly AppDbContext _db;

    public PlanService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<PlanDto>> GetActivePlansAsync()
    {
        var plans = await _db.Plans.AsNoTracking()
            .Where(p => p.IsActive)
            .OrderBy(p => p.SortOrder).ThenBy(p => p.PlanId)
            .ToListAsync();
        return plans.Select(ToDto).ToList();
    }

    public async Task<List<PlanDto>> GetAllPlansAsync()
    {
        var plans = await _db.Plans.AsNoTracking()
            .OrderBy(p => p.SortOrder).ThenBy(p => p.PlanId)
            .ToListAsync();
        return plans.Select(ToDto).ToList();
    }

    public async Task<ServiceResult<PlanDto>> CreateAsync(PlanRequestDto dto)
    {
        var name = dto.Name.Trim();
        if (name.Length < 2)
            return ServiceResult<PlanDto>.BadRequest("Name must be 2 to 50 characters.");

        // A new plan is never the Free plan, so price and duration must be real values.
        var paidError = ValidatePaidValues(dto);
        if (paidError != null)
            return ServiceResult<PlanDto>.BadRequest(paidError);

        if (await _db.Plans.AnyAsync(p => p.Name == name))
            return ServiceResult<PlanDto>.Conflict("A plan with this name already exists.");

        var plan = new Plan { IsFree = false };
        Apply(plan, dto, name);
        _db.Plans.Add(plan);
        await _db.SaveChangesAsync();

        return ServiceResult<PlanDto>.Ok(ToDto(plan));
    }

    public async Task<ServiceResult<PlanDto>> UpdateAsync(int planId, PlanRequestDto dto)
    {
        var plan = await _db.Plans.FirstOrDefaultAsync(p => p.PlanId == planId);
        if (plan == null)
            return ServiceResult<PlanDto>.NotFound("Plan not found.");

        var name = dto.Name.Trim();
        if (name.Length < 2)
            return ServiceResult<PlanDto>.BadRequest("Name must be 2 to 50 characters.");

        if (plan.IsFree)
        {
            // The Free plan is the fallback for everyone, so its price, duration and
            // active flag are locked.
            if (dto.PriceInr != plan.PriceInr || dto.DurationDays != plan.DurationDays || !dto.IsActive)
                return ServiceResult<PlanDto>.BadRequest("The Free plan's price, duration and active flag cannot be changed.");
        }
        else
        {
            var paidError = ValidatePaidValues(dto);
            if (paidError != null)
                return ServiceResult<PlanDto>.BadRequest(paidError);
        }

        if (await _db.Plans.AnyAsync(p => p.Name == name && p.PlanId != planId))
            return ServiceResult<PlanDto>.Conflict("A plan with this name already exists.");

        Apply(plan, dto, name);
        await _db.SaveChangesAsync();

        return ServiceResult<PlanDto>.Ok(ToDto(plan));
    }

    // ---------------- helpers ----------------

    // Price 1 to 100000 and duration 1 to 730 days (the DTO also allows 0 for the Free plan).
    private static string? ValidatePaidValues(PlanRequestDto dto)
    {
        if (dto.PriceInr < 1 || dto.PriceInr > 100000)
            return "Price must be between 1 and 100000.";
        if (dto.DurationDays < 1 || dto.DurationDays > 730)
            return "Duration must be between 1 and 730 days.";
        return null;
    }

    private static void Apply(Plan plan, PlanRequestDto dto, string name)
    {
        plan.Name = name;
        plan.Description = dto.Description?.Trim() ?? "";
        plan.PriceInr = Math.Round(dto.PriceInr, 2);
        plan.DurationDays = dto.DurationDays;
        plan.InterestsPerMonth = dto.InterestsPerMonth;
        plan.CanSeeProfileViewers = dto.CanSeeProfileViewers;
        plan.CanSeeContactDetails = dto.CanSeeContactDetails;
        plan.IsFeatured = dto.IsFeatured;
        plan.IsActive = dto.IsActive;
        plan.SortOrder = dto.SortOrder;
    }

    // Public so SubscriptionService can reuse the same mapping.
    public static PlanDto ToDto(Plan p) => new()
    {
        PlanId = p.PlanId,
        Name = p.Name,
        Description = p.Description,
        PriceInr = p.PriceInr,
        DurationDays = p.DurationDays,
        InterestsPerMonth = p.InterestsPerMonth,
        CanSeeProfileViewers = p.CanSeeProfileViewers,
        CanSeeContactDetails = p.CanSeeContactDetails,
        IsFeatured = p.IsFeatured,
        IsFree = p.IsFree,
        IsActive = p.IsActive,
        SortOrder = p.SortOrder
    };
}
