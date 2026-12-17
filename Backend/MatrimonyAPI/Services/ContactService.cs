// Shows another person's email and phone, but only when BOTH rules pass:
//   1. my plan includes contact details (Platinum), and
//   2. an interest between us is Accepted (either of us may have sent it).

using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Interests;
using MatrimonyAPI.Helpers;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class ContactService : IContactService
{
    private readonly AppDbContext _db;
    private readonly IPlanAccessService _planAccess;

    public ContactService(AppDbContext db, IPlanAccessService planAccess)
    {
        _db = db;
        _planAccess = planAccess;
    }

    public async Task<ServiceResult<ContactDetailsDto>> GetContactAsync(int callerUserId, int targetUserId)
    {
        // Rule 1: the plan must allow contact details.
        var current = await _planAccess.GetCurrentPlanAsync(callerUserId);
        if (!current.Plan.CanSeeContactDetails)
        {
            return ServiceResult<ContactDetailsDto>.UpgradeRequired("Upgrade to Platinum to see contact details.");
        }

        // The person must exist and be a normal member (staff accounts are not members).
        var target = await _db.Users
            .AsNoTracking()
            .Where(u => u.UserId == targetUserId && u.Role == Roles.User)
            .Select(u => new
            {
                u.UserId,
                u.FullName,
                u.Email,
                Phone = u.Profile != null ? u.Profile.Phone : null
            })
            .FirstOrDefaultAsync();

        if (target == null)
        {
            return ServiceResult<ContactDetailsDto>.NotFound("User not found.");
        }

        // Rule 2: an Accepted interest between the two of us, in either direction.
        var accepted = await _db.InterestRequests.AnyAsync(i =>
            i.Status == "Accepted" &&
            ((i.SenderId == callerUserId && i.ReceiverId == targetUserId) ||
             (i.SenderId == targetUserId && i.ReceiverId == callerUserId)));

        if (!accepted)
        {
            return ServiceResult<ContactDetailsDto>.Forbidden(
                "Contact details are shared only after an interest is accepted.");
        }

        return ServiceResult<ContactDetailsDto>.Ok(new ContactDetailsDto
        {
            UserId = target.UserId,
            FullName = target.FullName,
            Email = target.Email,
            Phone = target.Phone
        });
    }
}
