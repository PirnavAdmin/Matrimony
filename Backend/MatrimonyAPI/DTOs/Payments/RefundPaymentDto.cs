// Body of PUT /api/admin/payments/{paymentId}/refund. The note is optional.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Payments;

public class RefundPaymentDto
{
    [StringLength(300, ErrorMessage = "Note can be at most 300 characters.")]
    public string? Note { get; set; }
}
