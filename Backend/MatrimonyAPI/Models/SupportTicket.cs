namespace MatrimonyAPI.Models;

// A help request. It can come from a logged-in user, or from someone who
// cannot log in (then UserId is null unless the email matches an account).
public class SupportTicket
{
    public int TicketId { get; set; }

    /// <summary>Reference shown to the requester, e.g. "TK-000123".</summary>
    public string Reference { get; set; } = "";

    /// <summary>The account this ticket belongs to (null for an unknown email).</summary>
    public int? UserId { get; set; }
    public AppUser? User { get; set; }

    public string ContactName { get; set; } = "";
    public string ContactEmail { get; set; } = "";

    /// <summary>6-character code that lets a logged-out requester open the ticket.</summary>
    public string AccessCode { get; set; } = "";

    /// <summary>"Login", "Payment", "Profile" or "Other".</summary>
    public string Category { get; set; } = "Other";

    public string Subject { get; set; } = "";

    /// <summary>"Open", "InProgress", "Resolved" or "Closed".</summary>
    public string Status { get; set; } = "Open";

    /// <summary>Support/Admin person handling the ticket.</summary>
    public int? AssignedToUserId { get; set; }
    public AppUser? AssignedTo { get; set; }

    /// <summary>Optional payment this ticket is about.</summary>
    public int? RelatedPaymentId { get; set; }
    public Payment? RelatedPayment { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public ICollection<TicketMessage> Messages { get; set; } = new List<TicketMessage>();
}
