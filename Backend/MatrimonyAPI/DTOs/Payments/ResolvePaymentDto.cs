// Body of PUT /api/staff/payments/{paymentId}/resolve.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Payments;

public class ResolvePaymentDto
{
    [Required(ErrorMessage = "A note is required.")]
    [StringLength(300, MinimumLength = 5, ErrorMessage = "Note must be 5 to 300 characters.")]
    public string Note { get; set; } = "";
}
