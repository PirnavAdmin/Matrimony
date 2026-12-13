namespace MatrimonyAPI.Models;

// One message in a ticket's conversation.
public class TicketMessage
{
    public int MessageId { get; set; }

    public int TicketId { get; set; }
    public SupportTicket Ticket { get; set; } = null!;

    /// <summary>Who wrote it. Null = the logged-out requester of a public ticket.</summary>
    public int? SenderUserId { get; set; }
    public AppUser? Sender { get; set; }

    /// <summary>True when written by Support or Admin.</summary>
    public bool IsStaff { get; set; }

    public string Body { get; set; } = "";

    public DateTime CreatedAt { get; set; }
}
