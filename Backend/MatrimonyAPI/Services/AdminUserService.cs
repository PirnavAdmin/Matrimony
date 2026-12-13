using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Admin;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

// Business logic for user management: list/search, block, role change, create staff,
// look up one user and unlock an account.
public class AdminUserService : IAdminUserService
{
    private readonly AppDbContext _context;
    private readonly IPlanAccessService _planAccess;
    private readonly PasswordHasher<AppUser> _passwordHasher = new();

    public AdminUserService(AppDbContext context, IPlanAccessService planAccess)
    {
        _context = context;
        _planAccess = planAccess;
    }

    public async Task<ServiceResult<PagedUsersDto>> GetUsersAsync(
        string? search, string? role, string? status, int pageNumber, int pageSize)
    {
        // Keep the paging numbers sensible.
        if (pageNumber < 1) pageNumber = 1;
        if (pageSize < 1) pageSize = 20;
        if (pageSize > 100) pageSize = 100;

        var query = _context.Users.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var text = search.Trim();
            query = query.Where(u => u.FullName.Contains(text) || u.Email.Contains(text));
        }

        if (!string.IsNullOrWhiteSpace(role))
        {
            if (!Roles.All.Contains(role))
            {
                return ServiceResult<PagedUsersDto>.BadRequest("Role must be User, Support or Admin.");
            }
            query = query.Where(u => u.Role == role);
        }

        var now = DateTime.UtcNow;
        if (!string.IsNullOrWhiteSpace(status))
        {
            switch (status.ToLowerInvariant())
            {
                case "active":
                    query = query.Where(u => !u.IsBlocked && (u.LockoutEndUtc == null || u.LockoutEndUtc <= now));
                    break;
                case "blocked":
                    query = query.Where(u => u.IsBlocked);
                    break;
                case "locked":
                    query = query.Where(u => u.LockoutEndUtc != null && u.LockoutEndUtc > now);
                    break;
                default:
                    return ServiceResult<PagedUsersDto>.BadRequest("Status must be active, blocked or locked.");
            }
        }

        var totalCount = await query.CountAsync();

        var users = await query
            .OrderBy(u => u.UserId)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return ServiceResult<PagedUsersDto>.Ok(new PagedUsersDto
        {
            Items = await ToSummariesAsync(users),
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
        });
    }

    public async Task<ServiceResult<UserSummaryDto>> BlockAsync(int adminId, int userId)
    {
        if (adminId == userId)
        {
            return ServiceResult<UserSummaryDto>.BadRequest("You cannot block your own account.");
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
        {
            return ServiceResult<UserSummaryDto>.NotFound("User not found.");
        }

        user.IsBlocked = true;
        await _context.SaveChangesAsync();
        return ServiceResult<UserSummaryDto>.Ok(await ToSummaryAsync(user));
    }

    public async Task<ServiceResult<UserSummaryDto>> UnblockAsync(int userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
        {
            return ServiceResult<UserSummaryDto>.NotFound("User not found.");
        }

        user.IsBlocked = false;
        await _context.SaveChangesAsync();
        return ServiceResult<UserSummaryDto>.Ok(await ToSummaryAsync(user));
    }

    public async Task<ServiceResult<UserSummaryDto>> ChangeRoleAsync(int adminId, int userId, ChangeRoleRequestDto request)
    {
        var newRole = request.Role.Trim();
        if (!Roles.All.Contains(newRole))
        {
            return ServiceResult<UserSummaryDto>.BadRequest("Role must be User, Support or Admin.");
        }

        // An admin who demotes themselves could leave the site without any admin.
        if (adminId == userId)
        {
            return ServiceResult<UserSummaryDto>.BadRequest("You cannot change your own role.");
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
        {
            return ServiceResult<UserSummaryDto>.NotFound("User not found.");
        }

        user.Role = newRole;
        await _context.SaveChangesAsync();
        return ServiceResult<UserSummaryDto>.Ok(await ToSummaryAsync(user));
    }

    public async Task<ServiceResult<UserSummaryDto>> CreateStaffAsync(CreateStaffRequestDto request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        if (await _context.Users.AnyAsync(u => u.Email == email))
        {
            return ServiceResult<UserSummaryDto>.Conflict("An account with this email already exists.");
        }

        var user = new AppUser
        {
            FullName = request.FullName.Trim(),
            Email = email,
            Role = Roles.Support,
            CreatedAt = DateTime.UtcNow
        };
        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        _context.Users.Add(user);
        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Unique index on Email rejected a duplicate created at the same moment.
            return ServiceResult<UserSummaryDto>.Conflict("An account with this email already exists.");
        }

        return ServiceResult<UserSummaryDto>.Ok(await ToSummaryAsync(user));
    }

    public async Task<ServiceResult<StaffUserDetailDto>> GetUserDetailAsync(int userId)
    {
        var user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
        {
            return ServiceResult<StaffUserDetailDto>.NotFound("User not found.");
        }

        var summary = await ToSummaryAsync(user);
        var current = await _planAccess.GetCurrentPlanAsync(userId);

        return ServiceResult<StaffUserDetailDto>.Ok(new StaffUserDetailDto
        {
            UserId = summary.UserId,
            FullName = summary.FullName,
            Email = summary.Email,
            Role = summary.Role,
            IsBlocked = summary.IsBlocked,
            IsLocked = summary.IsLocked,
            LockoutEndUtc = summary.LockoutEndUtc,
            CreatedAt = summary.CreatedAt,
            CurrentPlanName = summary.CurrentPlanName,
            HasProfile = summary.HasProfile,
            CurrentPlan = new CurrentPlanDto
            {
                PlanId = current.Plan.PlanId,
                Name = current.Plan.Name,
                EndUtc = current.Subscription?.EndUtc
            }
        });
    }

    public async Task<ServiceResult<string>> UnlockAsync(int userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
        {
            return ServiceResult<string>.NotFound("User not found.");
        }

        user.FailedLoginCount = 0;
        user.LockoutEndUtc = null;
        await _context.SaveChangesAsync();
        return ServiceResult<string>.Ok("Account unlocked.");
    }

    // ---- helpers ----

    private async Task<UserSummaryDto> ToSummaryAsync(AppUser user)
    {
        var list = await ToSummariesAsync(new List<AppUser> { user });
        return list[0];
    }

    // Builds summaries for many users with only 2 extra queries (plan names + profiles).
    private async Task<List<UserSummaryDto>> ToSummariesAsync(List<AppUser> users)
    {
        var ids = users.Select(u => u.UserId).ToList();
        var now = DateTime.UtcNow;

        // Active paid subscriptions of these users. If someone has two, show the dearest plan.
        var subs = await _context.Subscriptions.AsNoTracking()
            .Where(s => ids.Contains(s.UserId) && s.Status == "Active" && s.EndUtc > now)
            .Select(s => new { s.UserId, PlanName = s.Plan.Name, s.Plan.PriceInr })
            .ToListAsync();

        var withProfile = await _context.Profiles.AsNoTracking()
            .Where(p => ids.Contains(p.UserId))
            .Select(p => p.UserId)
            .ToListAsync();

        return users.Select(u => new UserSummaryDto
        {
            UserId = u.UserId,
            FullName = u.FullName,
            Email = u.Email,
            Role = u.Role,
            IsBlocked = u.IsBlocked,
            IsLocked = u.LockoutEndUtc != null && u.LockoutEndUtc > now,
            LockoutEndUtc = u.LockoutEndUtc,
            CreatedAt = u.CreatedAt,
            CurrentPlanName = subs.Where(s => s.UserId == u.UserId)
                                  .OrderByDescending(s => s.PriceInr)
                                  .Select(s => s.PlanName)
                                  .FirstOrDefault() ?? "Free",
            HasProfile = withProfile.Contains(u.UserId)
        }).ToList();
    }
}
