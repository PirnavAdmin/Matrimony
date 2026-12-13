namespace MatrimonyAPI.Models;

// One period during which a user has a paid plan.
// A user's current plan = their Active subscription whose EndUtc is in the future; otherwise Free.
// Only PlanAccessService (Common) creates or changes subscriptions.
public class Subscription
{
    public int SubscriptionId { get; set; }

    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;

    public int PlanId { get; set; }
    public Plan Plan { get; set; } = null!;

    /// <summary>The payment that bought this period (null only if created another way).</summary>
    public int? PaymentId { get; set; }
    public Payment? Payment { get; set; }

    public DateTime StartUtc { get; set; }
    public DateTime EndUtc { get; set; }

    /// <summary>"Active" or "Cancelled". An Active row whose EndUtc has passed simply counts as expired.</summary>
    public string Status { get; set; } = "Active";

    /// <summary>Why it was cancelled, e.g. "Upgraded" or "Refunded".</summary>
    public string? CancelledReason { get; set; }

    public DateTime CreatedAt { get; set; }
}
