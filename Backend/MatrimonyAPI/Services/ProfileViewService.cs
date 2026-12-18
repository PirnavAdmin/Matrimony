// Module owner: Pavitra Kotyada
// ProfileViewService stores and reads the ProfileViews table.

using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Profile;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class ProfileViewService : IProfileViewService
{
    private const int MaxViewers = 50;

    private readonly AppDbContext _db;
    private readonly IPlanAccessService _planAccess;

    public ProfileViewService(AppDbContext db, IPlanAccessService planAccess)
    {
        _db = db;
        _planAccess = planAccess;
    }

    public async Task RecordViewAsync(int viewerUserId, int viewedUserId)
    {
        // Looking at your own profile is not a "view".
        if (viewerUserId == viewedUserId)
            return;

        var now = DateTime.UtcNow;
        var view = await _db.ProfileViews
            .FirstOrDefaultAsync(v => v.ViewerUserId == viewerUserId && v.ViewedUserId == viewedUserId);

        if (view != null)
        {
            // Seen before: only the time changes (upsert = update or insert).
            view.ViewedAt = now;
        }
        else
        {
            view = new ProfileView { ViewerUserId = viewerUserId, ViewedUserId = viewedUserId, ViewedAt = now };
            _db.ProfileViews.Add(view);
        }

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Two requests inserted the same pair at the same moment and the unique index refused one.
            // A missed view count must never break the profile page, so we just ignore it.
            _db.Entry(view).State = EntityState.Detached;
        }
    }

    public async Task<ServiceResult<List<ProfileViewerDto>>> GetViewersAsync(int userId)
    {
        var current = await _planAccess.GetCurrentPlanAsync(userId);
        if (!current.Plan.CanSeeProfileViewers)
            return ServiceResult<List<ProfileViewerDto>>.UpgradeRequired(
                "Upgrade to Gold or Platinum to see who viewed your profile.");

        // Join the views with the viewer's profile (a viewer without a profile is skipped).
        var rows = await (
            from v in _db.ProfileViews.AsNoTracking()
            where v.ViewedUserId == userId
            join p in _db.Profiles.AsNoTracking() on v.ViewerUserId equals p.UserId
            orderby v.ViewedAt descending
            select new
            {
                p.UserId,
                p.ProfileId,
                p.User.FullName,
                p.DateOfBirth,
                p.Location,
                p.PhotoUrl,
                v.ViewedAt
            })
            .Take(MaxViewers)
            .ToListAsync();

        // Age is calculated here because the database does not store it.
        var viewers = rows.Select(r => new ProfileViewerDto
        {
            UserId = r.UserId,
            ProfileId = r.ProfileId,
            FullName = r.FullName,
            Age = AgeCalculator.CalculateAge(r.DateOfBirth),
            Location = r.Location,
            PhotoUrl = r.PhotoUrl,
            ViewedAt = r.ViewedAt
        }).ToList();

        return ServiceResult<List<ProfileViewerDto>>.Ok(viewers);
    }
}
