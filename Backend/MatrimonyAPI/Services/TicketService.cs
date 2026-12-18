// Module owner: Pavitra Kotyada
// TicketService holds the rules for support tickets.
//
// Ticket status flow:  Open -> InProgress -> Resolved -> Closed
//   * staff replies on an Open ticket   -> InProgress
//   * a user/requester replies on Resolved -> back to Open
//   * nobody can reply on a Closed ticket
//
// Public tickets (no login) are protected by 3 things:
//   1. a random access code that only the requester received,
//   2. the same 404 for every wrong guess (no hint which part was wrong),
//   3. a limit of 3 tickets per email per hour.

using System.Linq.Expressions;
using System.Security.Cryptography;
using System.Text;
using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Tickets;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class TicketService : ITicketService
{
    private const string Open = "Open";
    private const string InProgress = "InProgress";
    private const string Resolved = "Resolved";
    private const string Closed = "Closed";

    private const string SupportName = "Two Hearts Support";
    private const int MaxPublicTicketsPerHour = 3;

    // No 0/O, 1/I/L: letters that look alike are left out so people can type the code easily.
    private const string CodeAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

    private static readonly string[] Categories = { "Login", "Payment", "Profile", "Other" };
    private static readonly string[] Statuses = { Open, InProgress, Resolved, Closed };

    private readonly AppDbContext _db;

    public TicketService(AppDbContext db)
    {
        _db = db;
    }

    // ======================= logged-in member =======================

    public async Task<ServiceResult<TicketDetailDto>> CreateAsync(int userId, CreateTicketRequestDto dto)
    {
        var category = NormalizeCategory(dto.Category);
        if (category == null)
            return ServiceResult<TicketDetailDto>.BadRequest("Category must be Login, Payment, Profile or Other.");

        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
            return ServiceResult<TicketDetailDto>.NotFound("User not found.");

        // A related payment must belong to this user.
        if (dto.RelatedPaymentId != null)
        {
            var ownsPayment = await _db.Payments.AnyAsync(p => p.PaymentId == dto.RelatedPaymentId && p.UserId == userId);
            if (!ownsPayment)
                return ServiceResult<TicketDetailDto>.BadRequest("The related payment was not found in your payments.");
        }

        var ticket = NewTicket(user.FullName, user.Email, category, dto.Subject, dto.Message, userId, userId);
        ticket.RelatedPaymentId = dto.RelatedPaymentId;
        await SaveNewTicketAsync(ticket);

        return ServiceResult<TicketDetailDto>.Ok(await LoadDetailAsync(ticket.TicketId, false));
    }

    public async Task<List<TicketSummaryDto>> GetMineAsync(int userId)
    {
        return await _db.SupportTickets.AsNoTracking()
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.CreatedAt).ThenByDescending(t => t.TicketId)
            .Select(ToSummary)
            .ToListAsync();
    }

    public async Task<ServiceResult<TicketDetailDto>> GetForUserAsync(int userId, int ticketId)
    {
        var owner = await _db.SupportTickets.AsNoTracking()
            .Where(t => t.TicketId == ticketId)
            .Select(t => new { t.UserId })
            .FirstOrDefaultAsync();

        if (owner == null)
            return ServiceResult<TicketDetailDto>.NotFound("Ticket not found.");
        if (owner.UserId != userId)
            return ServiceResult<TicketDetailDto>.Forbidden("This ticket belongs to another user.");

        return ServiceResult<TicketDetailDto>.Ok(await LoadDetailAsync(ticketId, false));
    }

    public async Task<ServiceResult<TicketMessageDto>> UserReplyAsync(int userId, int ticketId, TicketReplyRequestDto dto)
    {
        var ticket = await _db.SupportTickets.FirstOrDefaultAsync(t => t.TicketId == ticketId);
        if (ticket == null)
            return ServiceResult<TicketMessageDto>.NotFound("Ticket not found.");
        if (ticket.UserId != userId)
            return ServiceResult<TicketMessageDto>.Forbidden("This ticket belongs to another user.");
        if (ticket.Status == Closed)
            return ServiceResult<TicketMessageDto>.BadRequest("This ticket is closed. Please open a new ticket.");

        var senderName = await _db.Users.Where(u => u.UserId == userId).Select(u => u.FullName).FirstAsync();
        var message = await AddMessageAsync(ticket, userId, false, dto.Body);
        return ServiceResult<TicketMessageDto>.Ok(ToMessageDto(message, senderName));
    }

    // ======================= public (not logged in) =======================

    public async Task<ServiceResult<PublicTicketCreatedDto>> CreatePublicAsync(CreatePublicTicketRequestDto dto)
    {
        var category = NormalizeCategory(dto.Category);
        if (category == null)
            return ServiceResult<PublicTicketCreatedDto>.BadRequest("Category must be Login, Payment, Profile or Other.");

        var email = NormalizeEmail(dto.Email);

        // Rate limit: 3 tickets per email in the last hour, the 4th is refused.
        var oneHourAgo = DateTime.UtcNow.AddHours(-1);
        // Only PUBLIC tickets count: their first message has no sender (nobody was logged in).
        var recent = await _db.SupportTickets.CountAsync(t =>
            t.ContactEmail == email && t.CreatedAt > oneHourAgo &&
            t.Messages.OrderBy(m => m.MessageId).First().SenderUserId == null);
        if (recent >= MaxPublicTicketsPerHour)
            return ServiceResult<PublicTicketCreatedDto>.TooManyRequests(
                "Too many tickets from this email. Please try again in an hour.");

        // If the email belongs to a registered account, link the ticket to it,
        // so the user also sees it in "my tickets" after logging in.
        var linkedUserId = await _db.Users
            .Where(u => u.Email == email)
            .Select(u => (int?)u.UserId)
            .FirstOrDefaultAsync();

        var ticket = NewTicket(dto.Name.Trim(), email, category, dto.Subject, dto.Message, linkedUserId, null);
        await SaveNewTicketAsync(ticket);

        return ServiceResult<PublicTicketCreatedDto>.Ok(new PublicTicketCreatedDto
        {
            Reference = ticket.Reference,
            AccessCode = ticket.AccessCode,
            Message = "Save your reference and access code to check replies."
        });
    }

    public async Task<ServiceResult<TicketDetailDto>> PublicLookupAsync(PublicTicketLookupRequestDto dto)
    {
        var (ticket, throttled) = await FindPublicTicketAsync(dto.Reference, dto.Email, dto.AccessCode);
        if (throttled)
            return ServiceResult<TicketDetailDto>.TooManyRequests("Too many attempts. Try again later.");
        if (ticket == null)
            return ServiceResult<TicketDetailDto>.NotFound("Ticket not found.");

        var detail = await LoadDetailAsync(ticket.TicketId, false);
        detail.UserId = null; // an anonymous caller does not need the linked account id
        return ServiceResult<TicketDetailDto>.Ok(detail);
    }

    public async Task<ServiceResult<TicketMessageDto>> PublicReplyAsync(PublicTicketReplyRequestDto dto)
    {
        var (ticket, throttled) = await FindPublicTicketAsync(dto.Reference, dto.Email, dto.AccessCode);
        if (throttled)
            return ServiceResult<TicketMessageDto>.TooManyRequests("Too many attempts. Try again later.");
        if (ticket == null)
            return ServiceResult<TicketMessageDto>.NotFound("Ticket not found.");
        if (ticket.Status == Closed)
            return ServiceResult<TicketMessageDto>.BadRequest("This ticket is closed. Please open a new ticket.");

        // SenderUserId = null means "the logged-out requester".
        var message = await AddMessageAsync(ticket, null, false, dto.Body);
        return ServiceResult<TicketMessageDto>.Ok(ToMessageDto(message, ticket.ContactName));
    }

    // ======================= Support / Admin =======================

    public async Task<TicketPageDto> GetStaffListAsync(int staffUserId, string? status, string? category, bool assignedToMe, int pageNumber, int pageSize)
    {
        pageNumber = Math.Max(1, pageNumber);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.SupportTickets.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var s = status.Trim();
            query = query.Where(t => t.Status == s);
        }
        if (!string.IsNullOrWhiteSpace(category))
        {
            var c = category.Trim();
            query = query.Where(t => t.Category == c);
        }
        if (assignedToMe)
            query = query.Where(t => t.AssignedToUserId == staffUserId);

        var total = await query.CountAsync();

        // Open and InProgress tickets first (they need work), then the newest first.
        var items = await query
            .OrderBy(t => (t.Status == Open || t.Status == InProgress) ? 0 : 1)
            .ThenByDescending(t => t.CreatedAt).ThenByDescending(t => t.TicketId)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(ToSummary)
            .ToListAsync();

        return new TicketPageDto
        {
            Items = items,
            TotalCount = total,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling(total / (double)pageSize)
        };
    }

    public async Task<ServiceResult<TicketDetailDto>> GetForStaffAsync(int ticketId)
    {
        if (!await _db.SupportTickets.AnyAsync(t => t.TicketId == ticketId))
            return ServiceResult<TicketDetailDto>.NotFound("Ticket not found.");

        return ServiceResult<TicketDetailDto>.Ok(await LoadDetailAsync(ticketId, true));
    }

    public async Task<ServiceResult<TicketMessageDto>> StaffReplyAsync(int staffUserId, int ticketId, TicketReplyRequestDto dto)
    {
        var ticket = await _db.SupportTickets.FirstOrDefaultAsync(t => t.TicketId == ticketId);
        if (ticket == null)
            return ServiceResult<TicketMessageDto>.NotFound("Ticket not found.");
        if (ticket.Status == Closed)
            return ServiceResult<TicketMessageDto>.BadRequest("This ticket is closed.");

        var staffName = await _db.Users.Where(u => u.UserId == staffUserId).Select(u => u.FullName).FirstAsync();
        var message = await AddMessageAsync(ticket, staffUserId, true, dto.Body);
        return ServiceResult<TicketMessageDto>.Ok(ToMessageDto(message, staffName));
    }

    public async Task<ServiceResult<TicketSummaryDto>> SetStatusAsync(int ticketId, string status)
    {
        var newStatus = Statuses.FirstOrDefault(s => s.Equals(status.Trim(), StringComparison.OrdinalIgnoreCase));
        if (newStatus == null)
            return ServiceResult<TicketSummaryDto>.BadRequest("Status must be Open, InProgress, Resolved or Closed.");

        var ticket = await _db.SupportTickets.FirstOrDefaultAsync(t => t.TicketId == ticketId);
        if (ticket == null)
            return ServiceResult<TicketSummaryDto>.NotFound("Ticket not found.");

        ticket.Status = newStatus;
        ticket.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return ServiceResult<TicketSummaryDto>.Ok(await LoadSummaryAsync(ticketId));
    }

    public async Task<ServiceResult<TicketSummaryDto>> AssignToMeAsync(int staffUserId, int ticketId)
    {
        var ticket = await _db.SupportTickets.FirstOrDefaultAsync(t => t.TicketId == ticketId);
        if (ticket == null)
            return ServiceResult<TicketSummaryDto>.NotFound("Ticket not found.");

        ticket.AssignedToUserId = staffUserId;
        ticket.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return ServiceResult<TicketSummaryDto>.Ok(await LoadSummaryAsync(ticketId));
    }

    // ======================= helpers =======================

    // The shape used for lists. EF turns this into one SQL query (it also counts the messages).
    private static readonly Expression<Func<SupportTicket, TicketSummaryDto>> ToSummary = t => new TicketSummaryDto
    {
        TicketId = t.TicketId,
        Reference = t.Reference,
        Category = t.Category,
        Subject = t.Subject,
        Status = t.Status,
        ContactName = t.ContactName,
        ContactEmail = t.ContactEmail,
        UserId = t.UserId,
        AssignedToName = t.AssignedTo != null ? t.AssignedTo.FullName : null,
        RelatedPaymentReference = t.RelatedPayment != null ? t.RelatedPayment.Reference : null,
        CreatedAt = t.CreatedAt,
        UpdatedAt = t.UpdatedAt,
        MessageCount = t.Messages.Count
    };

    private async Task<TicketSummaryDto> LoadSummaryAsync(int ticketId)
    {
        return await _db.SupportTickets.AsNoTracking()
            .Where(t => t.TicketId == ticketId)
            .Select(ToSummary)
            .FirstAsync();
    }

    // Loads a ticket with its messages. staffView = true shows real staff names;
    // staffView = false (member / public) shows "Two Hearts Support" instead.
    private async Task<TicketDetailDto> LoadDetailAsync(int ticketId, bool staffView)
    {
        var t = await _db.SupportTickets.AsNoTracking()
            .Include(x => x.AssignedTo)
            .Include(x => x.RelatedPayment)
            .Include(x => x.Messages).ThenInclude(m => m.Sender)
            .AsSplitQuery()
            .FirstAsync(x => x.TicketId == ticketId);

        return new TicketDetailDto
        {
            TicketId = t.TicketId,
            Reference = t.Reference,
            Category = t.Category,
            Subject = t.Subject,
            Status = t.Status,
            ContactName = t.ContactName,
            ContactEmail = t.ContactEmail,
            UserId = t.UserId,
            // Members and the public do not need to know which staff member has the ticket.
            AssignedToName = staffView ? t.AssignedTo?.FullName : null,
            RelatedPaymentReference = t.RelatedPayment?.Reference,
            RelatedPaymentId = t.RelatedPaymentId,
            CreatedAt = t.CreatedAt,
            UpdatedAt = t.UpdatedAt,
            MessageCount = t.Messages.Count,
            Messages = t.Messages
                .OrderBy(m => m.CreatedAt).ThenBy(m => m.MessageId)
                .Select(m => new TicketMessageDto
                {
                    MessageId = m.MessageId,
                    SenderName = m.IsStaff
                        ? (staffView ? m.Sender?.FullName ?? SupportName : SupportName)
                        : (m.Sender?.FullName ?? t.ContactName),
                    IsStaff = m.IsStaff,
                    Body = m.Body,
                    CreatedAt = m.CreatedAt
                })
                .ToList()
        };
    }

    private static TicketMessageDto ToMessageDto(TicketMessage m, string senderName) => new()
    {
        MessageId = m.MessageId,
        SenderName = senderName,
        IsStaff = m.IsStaff,
        Body = m.Body,
        CreatedAt = m.CreatedAt
    };

    // Adds a message, applies the status rules and saves once.
    private async Task<TicketMessage> AddMessageAsync(SupportTicket ticket, int? senderUserId, bool isStaff, string body)
    {
        var now = DateTime.UtcNow;
        var message = new TicketMessage
        {
            TicketId = ticket.TicketId,
            SenderUserId = senderUserId,
            IsStaff = isStaff,
            Body = body.Trim(),
            CreatedAt = now
        };
        _db.TicketMessages.Add(message);

        if (isStaff && ticket.Status == Open)
            ticket.Status = InProgress;          // staff started working on it
        else if (!isStaff && ticket.Status == Resolved)
            ticket.Status = Open;                // the requester says "not solved": reopen

        ticket.UpdatedAt = now;
        await _db.SaveChangesAsync();
        return message;
    }

    // Builds a new ticket object (not saved yet) with its first message and a random access code.
    private static SupportTicket NewTicket(string name, string email, string category, string subject, string firstMessage, int? userId, int? senderUserId)
    {
        var now = DateTime.UtcNow;
        var ticket = new SupportTicket
        {
            Reference = "", // set after the first save, because it contains the TicketId
            UserId = userId,
            ContactName = name,
            ContactEmail = NormalizeEmail(email),
            AccessCode = GenerateAccessCode(),
            Category = category,
            Subject = subject.Trim(),
            Status = Open,
            CreatedAt = now,
            UpdatedAt = now
        };
        ticket.Messages.Add(new TicketMessage
        {
            SenderUserId = senderUserId,
            IsStaff = false,
            Body = firstMessage.Trim(),
            CreatedAt = now
        });
        return ticket;
    }

    // Two saves: the TicketId only exists after the first save, and the reference is built from it.
    // That is why the Reference column has no unique index (see AppDbContext).
    // Both saves sit in ONE transaction: if the second save fails, the first one is rolled back,
    // so we never keep a ticket with an empty Reference.
    private async Task SaveNewTicketAsync(SupportTicket ticket)
    {
        await using var tx = await _db.Database.BeginTransactionAsync();

        _db.SupportTickets.Add(ticket);
        await _db.SaveChangesAsync();                       // 1st save: the database gives TicketId

        ticket.Reference = "TK-" + ticket.TicketId.ToString("D6");
        await _db.SaveChangesAsync();                       // 2nd save: store the reference

        await tx.CommitAsync();
    }

    // ---- brute-force protection for the public lookup/reply ----
    // The access code has only 6 characters, so we must stop someone from trying many codes.
    // We remember the failed attempts per reference, in memory (a static dictionary shared by all requests).
    // After 5 failed attempts within 15 minutes the reference is blocked (429) until the window ends,
    // even if the right code is then sent. A successful lookup does NOT reset the counter.
    // The counters are lost when the app restarts. That is acceptable here: no extra table is needed,
    // and a restart only gives an attacker a fresh window of 5 guesses, which is still far too few.
    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan AttemptWindow = TimeSpan.FromMinutes(15);
    private static readonly object AttemptsLock = new();
    private static readonly Dictionary<string, (int Count, DateTime WindowStartUtc)> FailedAttempts = new();

    // True when this reference has used up its failed attempts and the window is still running.
    private static bool IsThrottled(string reference)
    {
        lock (AttemptsLock)
        {
            if (!FailedAttempts.TryGetValue(reference, out var entry))
                return false;
            if (DateTime.UtcNow - entry.WindowStartUtc >= AttemptWindow)
            {
                FailedAttempts.Remove(reference);   // the window is over: start fresh
                return false;
            }
            return entry.Count >= MaxFailedAttempts;
        }
    }

    private static void RegisterFailure(string reference)
    {
        lock (AttemptsLock)
        {
            var now = DateTime.UtcNow;

            // Housekeeping: stop the dictionary from growing forever when someone sends random references.
            if (FailedAttempts.Count > 10000)
            {
                foreach (var key in FailedAttempts.Where(kv => now - kv.Value.WindowStartUtc >= AttemptWindow)
                                                  .Select(kv => kv.Key).ToList())
                    FailedAttempts.Remove(key);
            }

            if (FailedAttempts.TryGetValue(reference, out var entry) && now - entry.WindowStartUtc < AttemptWindow)
                FailedAttempts[reference] = (entry.Count + 1, entry.WindowStartUtc);
            else
                FailedAttempts[reference] = (1, now);
        }
    }

    // Finds a ticket for the public lookup. Returns (null, false) for every kind of mistake
    // (unknown reference, wrong email, wrong code) so an attacker learns nothing,
    // and (null, true) when this reference is temporarily blocked.
    private async Task<(SupportTicket? Ticket, bool Throttled)> FindPublicTicketAsync(string reference, string email, string accessCode)
    {
        var reference2 = reference.Trim().ToUpperInvariant();
        var email2 = NormalizeEmail(email);

        if (IsThrottled(reference2))
            return (null, true);

        var ticket = await _db.SupportTickets.FirstOrDefaultAsync(t => t.Reference == reference2);

        // Check ALL three parts before deciding, so the time taken does not reveal which part was wrong.
        var found = ticket != null;
        var emailOk = found && CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(ticket!.ContactEmail), Encoding.UTF8.GetBytes(email2));
        var codeOk = CodeMatches(ticket?.AccessCode ?? "", accessCode);

        if (found && emailOk && codeOk)
            return (ticket, false);

        RegisterFailure(reference2);
        return (null, false);
    }

    // Case-insensitive and constant-time: comparing every byte takes the same time even when the
    // first characters are wrong, so timing cannot be used to guess the code letter by letter.
    private static bool CodeMatches(string expected, string given)
    {
        var a = Encoding.UTF8.GetBytes(expected.Trim().ToUpperInvariant());
        var b = Encoding.UTF8.GetBytes(given.Trim().ToUpperInvariant());
        return CryptographicOperations.FixedTimeEquals(a, b);
    }

    // 6 random characters from the alphabet, using the secure random generator (not System.Random).
    private static string GenerateAccessCode()
    {
        var chars = new char[6];
        for (var i = 0; i < chars.Length; i++)
            chars[i] = CodeAlphabet[RandomNumberGenerator.GetInt32(CodeAlphabet.Length)];
        return new string(chars);
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    // Returns the category with the correct spelling, or null if it is not allowed.
    private static string? NormalizeCategory(string category) =>
        Categories.FirstOrDefault(c => c.Equals(category.Trim(), StringComparison.OrdinalIgnoreCase));
}
