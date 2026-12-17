// Query values for GET /api/staff/payments.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Payments;

public class StaffPaymentFilterDto
{
    /// <summary>Optional: Success, Failed or Refunded.</summary>
    public string? Status { get; set; }

    /// <summary>Optional: matches the user's name, email or the payment reference (contains).</summary>
    public string? Search { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "PageNumber must be 1 or more.")]
    public int PageNumber { get; set; } = 1;

    [Range(1, 50, ErrorMessage = "PageSize must be between 1 and 50.")]
    public int PageSize { get; set; } = 20;
}
