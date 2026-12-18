// Module owner: Pavitra Kotyada
// DTOs (JSON shapes) for support tickets: what the client sends and what we send back.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Tickets;

// ---------- requests ----------

// A logged-in user opens a ticket.
public class CreateTicketRequestDto
{
    [Required(ErrorMessage = "Category is required.")]
    public string Category { get; set; } = "";

    [Required(ErrorMessage = "Subject is required.")]
    [StringLength(150, MinimumLength = 3, ErrorMessage = "Subject must be 3 to 150 characters.")]
    public string Subject { get; set; } = "";

    [Required(ErrorMessage = "Message is required.")]
    [StringLength(2000, MinimumLength = 1, ErrorMessage = "Message must be 1 to 2000 characters.")]
    public string Message { get; set; } = "";

    // Optional: the payment this ticket is about (must be the user's own payment).
    public int? RelatedPaymentId { get; set; }
}

// Someone who cannot log in opens a ticket with name + email.
public class CreatePublicTicketRequestDto
{
    [Required(ErrorMessage = "Name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Name must be 2 to 100 characters.")]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email.")]
    [StringLength(150, ErrorMessage = "Email can have at most 150 characters.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Category is required.")]
    public string Category { get; set; } = "";

    [Required(ErrorMessage = "Subject is required.")]
    [StringLength(150, MinimumLength = 3, ErrorMessage = "Subject must be 3 to 150 characters.")]
    public string Subject { get; set; } = "";

    [Required(ErrorMessage = "Message is required.")]
    [StringLength(2000, MinimumLength = 1, ErrorMessage = "Message must be 1 to 2000 characters.")]
    public string Message { get; set; } = "";
}

// A reply on a ticket (user and staff use the same shape).
public class TicketReplyRequestDto
{
    [Required(ErrorMessage = "Message is required.")]
    [StringLength(2000, MinimumLength = 1, ErrorMessage = "Message must be 1 to 2000 characters.")]
    public string Body { get; set; } = "";
}

// Public "check my ticket": reference + email + access code.
public class PublicTicketLookupRequestDto
{
    [Required, StringLength(12)] public string Reference { get; set; } = "";
    [Required, StringLength(150)] public string Email { get; set; } = "";
    [Required, StringLength(6, MinimumLength = 6, ErrorMessage = "The access code has exactly 6 characters.")]
    public string AccessCode { get; set; } = "";
}

public class PublicTicketReplyRequestDto : PublicTicketLookupRequestDto
{
    [Required(ErrorMessage = "Message is required.")]
    [StringLength(2000, MinimumLength = 1, ErrorMessage = "Message must be 1 to 2000 characters.")]
    public string Body { get; set; } = "";
}

// Staff changes the status of a ticket.
public class TicketStatusRequestDto
{
    [Required(ErrorMessage = "Status is required.")]
    public string Status { get; set; } = "";
}

// ---------- responses ----------

public class TicketSummaryDto
{
    public int TicketId { get; set; }
    public string Reference { get; set; } = "";
    public string Category { get; set; } = "";
    public string Subject { get; set; } = "";
    public string Status { get; set; } = "";
    public string ContactName { get; set; } = "";
    public string ContactEmail { get; set; } = "";
    public int? UserId { get; set; }
    public string? AssignedToName { get; set; }
    public string? RelatedPaymentReference { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int MessageCount { get; set; }
}

public class TicketMessageDto
{
    public int MessageId { get; set; }
    public string SenderName { get; set; } = "";
    public bool IsStaff { get; set; }
    public string Body { get; set; } = "";
    public DateTime CreatedAt { get; set; }
}

public class TicketDetailDto : TicketSummaryDto
{
    public int? RelatedPaymentId { get; set; }
    public List<TicketMessageDto> Messages { get; set; } = new();
}

// Answer to a new public ticket. The access code is shown only once, right here.
public class PublicTicketCreatedDto
{
    public string Reference { get; set; } = "";
    public string AccessCode { get; set; } = "";
    public string Message { get; set; } = "";
}

public class TicketPageDto
{
    public List<TicketSummaryDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}
