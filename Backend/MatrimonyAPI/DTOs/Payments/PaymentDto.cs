// One payment as the owner sees it (JSON names follow API-CONTRACT.md section 8).

namespace MatrimonyAPI.DTOs.Payments;

public class PaymentDto
{
    public int PaymentId { get; set; }
    public string Reference { get; set; } = "";
    public int PlanId { get; set; }
    public string PlanName { get; set; } = "";
    public decimal AmountInr { get; set; }

    /// <summary>"Success", "Failed" or "Refunded" ("Pending" is never visible: checkout is one step).</summary>
    public string Status { get; set; } = "";

    public string CardHolderName { get; set; } = "";
    public string CardLast4 { get; set; } = "";
    public string? FailureReason { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? ResolutionNote { get; set; }

    /// <summary>End date of the subscription this payment created (null if it created none).</summary>
    public DateTime? SubscriptionEndUtc { get; set; }
}
