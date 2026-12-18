// Body of POST /api/payments/checkout.
// IMPORTANT: the browser sends ONLY the last 4 digits of the card.
// The full card number and the CVV never leave the browser (they are never sent to our server).

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Payments;

public class CheckoutRequestDto
{
    [Range(1, int.MaxValue, ErrorMessage = "PlanId must be a valid plan id.")]
    public int PlanId { get; set; }

    [Required(ErrorMessage = "Card holder name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Card holder name must be 2 to 100 characters.")]
    public string CardHolderName { get; set; } = "";

    // "^\d{4}$" means: exactly four digits, nothing else.
    [Required(ErrorMessage = "Last 4 digits of the card are required.")]
    [RegularExpression(@"^\d{4}$", ErrorMessage = "CardLast4 must be exactly 4 digits.")]
    public string CardLast4 { get; set; } = "";
}
