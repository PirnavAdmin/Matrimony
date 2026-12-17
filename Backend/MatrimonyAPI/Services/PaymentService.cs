using System.Security.Cryptography;
using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Payments;
using MatrimonyAPI.DTOs.Search;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class PaymentService : IPaymentService
{
    private const string Success = "Success";
    private const string Failed = "Failed";
    private const string Refunded = "Refunded";

    // The test card that is always declined (see the design: ending 0002).
    private const string DeclinedCardLast4 = "0002";

    private readonly AppDbContext _db;
    private readonly IPlanAccessService _planAccess;

    public PaymentService(AppDbContext db, IPlanAccessService planAccess)
    {
        _db = db;
        _planAccess = planAccess;
    }

    // ---------------------------------------------------------------
    // Checkout
    // ---------------------------------------------------------------
    public async Task<ServiceResult<PaymentDto>> CheckoutAsync(int userId, CheckoutRequestDto dto)
    {
        var plan = await _db.Plans.FirstOrDefaultAsync(p => p.PlanId == dto.PlanId);
        if (plan == null)
        {
            return ServiceResult<PaymentDto>.NotFound("Plan not found.");
        }

        // Buying rules (Free plan, inactive plan, downgrade). If refused, NO payment row is created.
        var refusal = await _planAccess.CheckCanBuyAsync(userId, plan);
        if (refusal != null)
        {
            return ServiceResult<PaymentDto>.BadRequest(refusal);
        }

        var now = DateTime.UtcNow;
        var declined = dto.CardLast4 == DeclinedCardLast4;

        var payment = new Payment
        {
            Reference = NewReference(),
            UserId = userId,
            PlanId = plan.PlanId,
            Plan = plan,
            AmountInr = plan.PriceInr, // copy the price now, the plan price may change later
            Status = declined ? Failed : Success,
            CardHolderName = dto.CardHolderName.Trim(),
            CardLast4 = dto.CardLast4,
            FailureReason = declined ? "Card declined by bank (simulated)." : null,
            CreatedAt = now,
            CompletedAt = now
        };

        _db.Payments.Add(payment);

        if (!declined)
        {
            // Only changes tracked entities (adds/updates a Subscription). We save once below.
            await _planAccess.ActivatePlanAsync(payment);
        }

        // ONE SaveChanges: payment + subscription are stored together or not at all.
        await SaveWithReferenceRetryAsync(payment);

        var result = await GetPaymentDtoAsync(payment.PaymentId);
        return ServiceResult<PaymentDto>.Ok(result!);
    }

    // ---------------------------------------------------------------
    // Lists
    // ---------------------------------------------------------------
    public async Task<ServiceResult<List<PaymentDto>>> GetMineAsync(int userId)
    {
        var list = await ToPaymentDtos(_db.Payments.AsNoTracking().Where(p => p.UserId == userId))
            .ToListAsync();

        return ServiceResult<List<PaymentDto>>.Ok(list);
    }

    public async Task<ServiceResult<PagedResultDto<StaffPaymentDto>>> GetStaffListAsync(StaffPaymentFilterDto filter)
    {
        var query = _db.Payments.AsNoTracking();

        var status = filter.Status?.Trim();
        if (!string.IsNullOrEmpty(status))
        {
            if (!new[] { Success, Failed, Refunded }.Contains(status, StringComparer.OrdinalIgnoreCase))
            {
                return ServiceResult<PagedResultDto<StaffPaymentDto>>.BadRequest(
                    "Status must be Success, Failed or Refunded.");
            }

            var normalized = new[] { Success, Failed, Refunded }
                .First(s => s.Equals(status, StringComparison.OrdinalIgnoreCase));
            query = query.Where(p => p.Status == normalized);
        }

        var search = filter.Search?.Trim();
        if (!string.IsNullOrEmpty(search))
        {
            query = query.Where(p =>
                p.User.FullName.Contains(search) ||
                p.User.Email.Contains(search) ||
                p.Reference.Contains(search));
        }

        var totalCount = await query.CountAsync();

        var items = await ToStaffPaymentDtos(query)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        return ServiceResult<PagedResultDto<StaffPaymentDto>>.Ok(new PagedResultDto<StaffPaymentDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize,
            TotalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize)
        });
    }

    // ---------------------------------------------------------------
    // Resolve a failed payment (Support or Admin)
    // ---------------------------------------------------------------
    public async Task<ServiceResult<StaffPaymentDto>> ResolveAsync(int staffUserId, int paymentId, ResolvePaymentDto dto)
    {
        // Tracked load, because we are going to change it.
        var payment = await _db.Payments.Include(p => p.Plan).FirstOrDefaultAsync(p => p.PaymentId == paymentId);
        if (payment == null)
        {
            return ServiceResult<StaffPaymentDto>.NotFound("Payment not found.");
        }

        if (payment.Status != Failed)
        {
            return ServiceResult<StaffPaymentDto>.BadRequest("Only a failed payment can be resolved.");
        }

        // The same buying rules apply now (for example the user may already own a higher plan).
        var refusal = await _planAccess.CheckCanBuyAsync(payment.UserId, payment.Plan);
        if (refusal != null)
        {
            return ServiceResult<StaffPaymentDto>.BadRequest(refusal);
        }

        payment.Status = Success;
        payment.FailureReason = null;
        payment.CompletedAt = DateTime.UtcNow;
        payment.ResolvedByUserId = staffUserId;
        payment.ResolutionNote = dto.Note.Trim();

        await _planAccess.ActivatePlanAsync(payment);

        await _db.SaveChangesAsync(); // payment + subscription together

        return ServiceResult<StaffPaymentDto>.Ok((await GetStaffDtoAsync(paymentId))!);
    }

    // ---------------------------------------------------------------
    // Refund a successful payment (Admin only)
    // ---------------------------------------------------------------
    public async Task<ServiceResult<StaffPaymentDto>> RefundAsync(int adminUserId, int paymentId, RefundPaymentDto dto)
    {
        var payment = await _db.Payments.FirstOrDefaultAsync(p => p.PaymentId == paymentId);
        if (payment == null)
        {
            return ServiceResult<StaffPaymentDto>.NotFound("Payment not found.");
        }

        if (payment.Status != Success)
        {
            return ServiceResult<StaffPaymentDto>.BadRequest("Only a successful payment can be refunded.");
        }

        payment.Status = Refunded;
        payment.RefundedByUserId = adminUserId;
        payment.RefundedAt = DateTime.UtcNow;

        // Optional note: stored in ResolutionNote (there is no separate refund-note column).
        if (!string.IsNullOrWhiteSpace(dto.Note))
        {
            payment.ResolutionNote = dto.Note.Trim();
        }

        // Cancels the subscription this payment created, if it is still active.
        await _planAccess.CancelForPaymentAsync(paymentId, "Refunded");

        await _db.SaveChangesAsync(); // payment + subscription together

        return ServiceResult<StaffPaymentDto>.Ok((await GetStaffDtoAsync(paymentId))!);
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------

    // "TH-" + today's UTC date + "-" + 6 random characters (A-Z, 0-9).
    // RandomNumberGenerator is the secure generator, so references cannot be guessed.
    private static string NewReference()
    {
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        var suffix = new char[6];
        for (var i = 0; i < suffix.Length; i++)
        {
            suffix[i] = chars[RandomNumberGenerator.GetInt32(chars.Length)];
        }

        return $"TH-{DateTime.UtcNow:yyyyMMdd}-{new string(suffix)}";
    }

    // Saves. Reference is unique in the database: if two payments get the same random value
    // (very rare), the database refuses; we make a new reference and try exactly once more.
    private async Task SaveWithReferenceRetryAsync(Payment payment)
    {
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            payment.Reference = NewReference();
            await _db.SaveChangesAsync();
        }
    }

    // SQL Server error numbers 2601 and 2627 mean "duplicate value in a unique index/key".
    private static bool IsUniqueViolation(DbUpdateException ex) =>
        ex.InnerException is SqlException { Number: 2601 or 2627 };

    private async Task<PaymentDto?> GetPaymentDtoAsync(int paymentId) =>
        await ToPaymentDtos(_db.Payments.AsNoTracking().Where(p => p.PaymentId == paymentId))
            .FirstOrDefaultAsync();

    private async Task<StaffPaymentDto?> GetStaffDtoAsync(int paymentId) =>
        await ToStaffPaymentDtos(_db.Payments.AsNoTracking().Where(p => p.PaymentId == paymentId))
            .FirstOrDefaultAsync();

    // Payment rows -> PaymentDto, newest first. One SQL query; the subscription end date is a subquery.
    private IQueryable<PaymentDto> ToPaymentDtos(IQueryable<Payment> source) =>
        source
            .OrderByDescending(p => p.CreatedAt)
            .ThenByDescending(p => p.PaymentId)
            .Select(p => new PaymentDto
            {
                PaymentId = p.PaymentId,
                Reference = p.Reference,
                PlanId = p.PlanId,
                PlanName = p.Plan.Name,
                AmountInr = p.AmountInr,
                Status = p.Status,
                CardHolderName = p.CardHolderName,
                CardLast4 = p.CardLast4,
                FailureReason = p.FailureReason,
                CreatedAt = p.CreatedAt,
                CompletedAt = p.CompletedAt,
                ResolutionNote = p.ResolutionNote,
                SubscriptionEndUtc = _db.Subscriptions
                    .Where(s => s.PaymentId == p.PaymentId)
                    .Select(s => (DateTime?)s.EndUtc)
                    .FirstOrDefault()
            });

    // Same, with the extra staff fields.
    private IQueryable<StaffPaymentDto> ToStaffPaymentDtos(IQueryable<Payment> source) =>
        source
            .OrderByDescending(p => p.CreatedAt)
            .ThenByDescending(p => p.PaymentId)
            .Select(p => new StaffPaymentDto
            {
                PaymentId = p.PaymentId,
                Reference = p.Reference,
                PlanId = p.PlanId,
                PlanName = p.Plan.Name,
                AmountInr = p.AmountInr,
                Status = p.Status,
                CardHolderName = p.CardHolderName,
                CardLast4 = p.CardLast4,
                FailureReason = p.FailureReason,
                CreatedAt = p.CreatedAt,
                CompletedAt = p.CompletedAt,
                ResolutionNote = p.ResolutionNote,
                SubscriptionEndUtc = _db.Subscriptions
                    .Where(s => s.PaymentId == p.PaymentId)
                    .Select(s => (DateTime?)s.EndUtc)
                    .FirstOrDefault(),
                UserId = p.UserId,
                UserName = p.User.FullName,
                UserEmail = p.User.Email,
                ResolvedByName = p.ResolvedBy != null ? p.ResolvedBy.FullName : null,
                RefundedByName = p.RefundedBy != null ? p.RefundedBy.FullName : null,
                RefundedAt = p.RefundedAt
            });
}
