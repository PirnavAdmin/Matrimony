// A payment as Support/Admin see it: everything in PaymentDto plus who paid and who handled it.

namespace MatrimonyAPI.DTOs.Payments;

public class StaffPaymentDto : PaymentDto
{
    public int UserId { get; set; }
    public string UserName { get; set; } = "";
    public string UserEmail { get; set; } = "";
    public string? ResolvedByName { get; set; }
    public string? RefundedByName { get; set; }
    public DateTime? RefundedAt { get; set; }
}
