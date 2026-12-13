namespace MatrimonyAPI.Models;

// One (simulated) payment attempt for a plan.
// Only the last 4 digits of the card are ever stored - never the full number or CVV.
public class Payment
{
    public int PaymentId { get; set; }

    /// <summary>Unique reference shown to the user, e.g. "TH-20261212-K7Q2ZP".</summary>
    public string Reference { get; set; } = "";

    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;

    public int PlanId { get; set; }
    public Plan Plan { get; set; } = null!;

    /// <summary>Price charged (copied from the plan at the time of purchase).</summary>
    public decimal AmountInr { get; set; }

    /// <summary>"Pending", "Success", "Failed" or "Refunded".</summary>
    public string Status { get; set; } = "Pending";

    public string CardHolderName { get; set; } = "";
    public string CardLast4 { get; set; } = "";

    public string? FailureReason { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }

    /// <summary>Support/Admin who resolved a failed payment, and their note.</summary>
    public int? ResolvedByUserId { get; set; }
    public AppUser? ResolvedBy { get; set; }
    public string? ResolutionNote { get; set; }

    /// <summary>Admin who refunded the payment, and when.</summary>
    public int? RefundedByUserId { get; set; }
    public AppUser? RefundedBy { get; set; }
    public DateTime? RefundedAt { get; set; }
}
