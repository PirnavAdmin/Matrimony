// Module owner: Pavitra Kotyada
// DTOs for "my subscription" and "my subscription history".

namespace MatrimonyAPI.DTOs.Plans;

// The active paid period (null in MySubscriptionDto when the user is on Free).
public class SubscriptionInfoDto
{
    public int SubscriptionId { get; set; }
    public DateTime StartUtc { get; set; }
    public DateTime EndUtc { get; set; }
    public string Status { get; set; } = "";
}

public class MySubscriptionDto
{
    public PlanDto Plan { get; set; } = new();
    public SubscriptionInfoDto? Subscription { get; set; }
    public int InterestsSentThisMonth { get; set; }

    // null = unlimited interests.
    public int? InterestsLeftThisMonth { get; set; }
}

public class SubscriptionHistoryDto
{
    public int SubscriptionId { get; set; }
    public string PlanName { get; set; } = "";
    public DateTime StartUtc { get; set; }
    public DateTime EndUtc { get; set; }
    public string Status { get; set; } = "";
    public string? CancelledReason { get; set; }
    public string? PaymentReference { get; set; }
}
