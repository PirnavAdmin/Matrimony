// Module owner: Pavitra Kotyada
// PlanRequestDto = the JSON an Admin sends to create or edit a plan.
// There is no PlanId or IsFree here: the Admin can never turn a plan into "the Free plan".
// Price 0 and duration 0 are allowed by these attributes only because the Free plan uses them;
// PlanService rejects them for every other plan.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Plans;

public class PlanRequestDto
{
    [Required(ErrorMessage = "Name is required.")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Name must be 2 to 50 characters.")]
    public string Name { get; set; } = "";

    [StringLength(300, ErrorMessage = "Description can have at most 300 characters.")]
    public string? Description { get; set; }

    [Range(typeof(decimal), "0", "100000", ErrorMessage = "Price must be between 1 and 100000.")]
    public decimal PriceInr { get; set; }

    [Range(0, 730, ErrorMessage = "Duration must be between 1 and 730 days.")]
    public int DurationDays { get; set; }

    // null = unlimited. If a number is sent it must be 1 to 1000.
    [Range(1, 1000, ErrorMessage = "Interests per month must be between 1 and 1000 (or empty for unlimited).")]
    public int? InterestsPerMonth { get; set; }

    public bool CanSeeProfileViewers { get; set; }
    public bool CanSeeContactDetails { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}
