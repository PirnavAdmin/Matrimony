using System.Linq.Expressions;
using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Interests;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class InterestService : IInterestService
{
    private const string Pending = "Pending";
    private const string Accepted = "Accepted";
    private const string Rejected = "Rejected";

    private readonly AppDbContext _db;
    private readonly IPlanAccessService _planAccess;

    public InterestService(AppDbContext db, IPlanAccessService planAccess)
    {
        _db = db;
        _planAccess = planAccess;
    }

    // ONE projection reused by every query: InterestRequest row -> InterestResponseDto.
    // Sender.Profile / Receiver.Profile can be null, so we write "x != null ? x.Id : (int?)null".
    // EF Core translates this to SQL (LEFT JOINs) and reads only the needed columns.
    private static readonly Expression<Func<InterestRequest, InterestResponseDto>> ToDto =
        i => new InterestResponseDto
        {
            InterestId = i.InterestId,
            SenderUserId = i.SenderId,
            SenderName = i.Sender.FullName,
            SenderProfileId = i.Sender.Profile != null ? i.Sender.Profile.ProfileId : (int?)null,
            SenderPhotoUrl = i.Sender.Profile != null ? i.Sender.Profile.PhotoUrl : null,
            ReceiverUserId = i.ReceiverId,
            ReceiverName = i.Receiver.FullName,
            ReceiverProfileId = i.Receiver.Profile != null ? i.Receiver.Profile.ProfileId : (int?)null,
            ReceiverPhotoUrl = i.Receiver.Profile != null ? i.Receiver.Profile.PhotoUrl : null,
            Status = i.Status,
            Message = i.Message,
            SentAt = i.SentAt,
            RespondedAt = i.RespondedAt
        };

    // ---------------------------------------------------------------
    // Send an interest
    // ---------------------------------------------------------------
    public async Task<ServiceResult<InterestResponseDto>> SendAsync(int senderUserId, SendInterestRequestDto dto)
    {
        // Rule 1: cannot send to yourself.
        if (dto.ReceiverUserId == senderUserId)
        {
            return ServiceResult<InterestResponseDto>.BadRequest("You cannot send an interest to yourself.");
        }

        // Rule 1b: monthly limit from the sender's current plan (null limit = unlimited).
        // Checked right after the self-send rule and before every other rule.
        // The count uses interests SENT since the 1st of this month (UTC), so the 5th still works
        // and the 6th is refused when the limit is 5.
        var current = await _planAccess.GetCurrentPlanAsync(senderUserId);
        var limit = current.Plan.InterestsPerMonth;
        if (limit.HasValue)
        {
            var sentThisMonth = await _planAccess.CountInterestsSentThisMonthAsync(senderUserId);
            if (sentThisMonth >= limit.Value)
            {
                return ServiceResult<InterestResponseDto>.UpgradeRequired(
                    $"{current.Plan.Name} plan allows {limit.Value} interests a month. Upgrade to send more.");
            }
        }

        // Rule 2: the sender needs a profile first.
        var senderHasProfile = await _db.Profiles.AnyAsync(p => p.UserId == senderUserId);
        if (!senderHasProfile)
        {
            return ServiceResult<InterestResponseDto>.BadRequest(
                "Create your profile before sending an interest.");
        }

        // Rule 3: the receiver user and the receiver profile must exist.
        var receiverExists = await _db.Users.AnyAsync(u => u.UserId == dto.ReceiverUserId);
        if (!receiverExists)
        {
            return ServiceResult<InterestResponseDto>.NotFound("Receiver not found.");
        }

        var receiverHasProfile = await _db.Profiles.AnyAsync(p => p.UserId == dto.ReceiverUserId);
        if (!receiverHasProfile)
        {
            return ServiceResult<InterestResponseDto>.NotFound("Receiver has not created a profile yet.");
        }

        // Rule 4: only one interest per (sender, receiver) pair.
        var alreadySent = await _db.InterestRequests
            .AnyAsync(i => i.SenderId == senderUserId && i.ReceiverId == dto.ReceiverUserId);
        if (alreadySent)
        {
            return ServiceResult<InterestResponseDto>.Conflict("You have already sent an interest to this person.");
        }

        var message = string.IsNullOrWhiteSpace(dto.Message) ? null : dto.Message.Trim();

        var interest = new InterestRequest
        {
            SenderId = senderUserId,
            ReceiverId = dto.ReceiverUserId,
            Status = Pending,
            Message = message,
            SentAt = DateTime.UtcNow
        };

        _db.InterestRequests.Add(interest);

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Two requests at the same moment: the unique index in the database stops the second one.
            return ServiceResult<InterestResponseDto>.Conflict("You have already sent an interest to this person.");
        }

        var response = await GetDtoAsync(interest.InterestId);
        return ServiceResult<InterestResponseDto>.Ok(response!);
    }

    // ---------------------------------------------------------------
    // Lists
    // ---------------------------------------------------------------
    public async Task<ServiceResult<List<InterestResponseDto>>> GetReceivedAsync(int userId, string? status)
    {
        if (!TryNormalizeStatus(status, out var normalized))
        {
            return ServiceResult<List<InterestResponseDto>>.BadRequest(
                "Status must be Pending, Accepted or Rejected.");
        }

        var query = _db.InterestRequests.AsNoTracking().Where(i => i.ReceiverId == userId);
        if (normalized != null)
        {
            query = query.Where(i => i.Status == normalized);
        }

        var list = await query
            .OrderByDescending(i => i.SentAt)
            .ThenByDescending(i => i.InterestId)
            .Select(ToDto)
            .ToListAsync();

        return ServiceResult<List<InterestResponseDto>>.Ok(list);
    }

    public async Task<ServiceResult<List<InterestResponseDto>>> GetSentAsync(int userId, string? status)
    {
        if (!TryNormalizeStatus(status, out var normalized))
        {
            return ServiceResult<List<InterestResponseDto>>.BadRequest(
                "Status must be Pending, Accepted or Rejected.");
        }

        var query = _db.InterestRequests.AsNoTracking().Where(i => i.SenderId == userId);
        if (normalized != null)
        {
            query = query.Where(i => i.Status == normalized);
        }

        var list = await query
            .OrderByDescending(i => i.SentAt)
            .ThenByDescending(i => i.InterestId)
            .Select(ToDto)
            .ToListAsync();

        return ServiceResult<List<InterestResponseDto>>.Ok(list);
    }

    // ---------------------------------------------------------------
    // Accept / Reject
    // ---------------------------------------------------------------
    public Task<ServiceResult<InterestResponseDto>> AcceptAsync(int userId, int interestId) =>
        RespondAsync(userId, interestId, Accepted);

    public Task<ServiceResult<InterestResponseDto>> RejectAsync(int userId, int interestId) =>
        RespondAsync(userId, interestId, Rejected);

    private async Task<ServiceResult<InterestResponseDto>> RespondAsync(int userId, int interestId, string newStatus)
    {
        // Load the real entity (tracked) because we are going to change it.
        var interest = await _db.InterestRequests.FirstOrDefaultAsync(i => i.InterestId == interestId);
        if (interest == null)
        {
            return ServiceResult<InterestResponseDto>.NotFound("Interest not found.");
        }

        // Only the receiver may answer. The id comes from the JWT, so it cannot be faked.
        if (interest.ReceiverId != userId)
        {
            return ServiceResult<InterestResponseDto>.Forbidden("Only the receiver can respond to this interest.");
        }

        if (interest.Status != Pending)
        {
            return ServiceResult<InterestResponseDto>.BadRequest("This interest has already been answered.");
        }

        interest.Status = newStatus;
        interest.RespondedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        var response = await GetDtoAsync(interest.InterestId);
        return ServiceResult<InterestResponseDto>.Ok(response!);
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------
    private Task<InterestResponseDto?> GetDtoAsync(int interestId) =>
        _db.InterestRequests
            .AsNoTracking()
            .Where(i => i.InterestId == interestId)
            .Select(ToDto)
            .FirstOrDefaultAsync();

    // Accepts null/blank (no filter) or Pending/Accepted/Rejected in any letter case.
    private static bool TryNormalizeStatus(string? status, out string? normalized)
    {
        normalized = null;
        if (string.IsNullOrWhiteSpace(status))
        {
            return true;
        }

        switch (status.Trim().ToLowerInvariant())
        {
            case "pending": normalized = Pending; return true;
            case "accepted": normalized = Accepted; return true;
            case "rejected": normalized = Rejected; return true;
            default: return false;
        }
    }
}
