// Module owner: Pavitra Kotyada
// PlanDto = a plan as the client sees it (the Plans table row).

namespace MatrimonyAPI.DTOs.Plans;

public class PlanDto
{
    public int PlanId { get; set; }
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public decimal PriceInr { get; set; }
    public int DurationDays { get; set; }
    public int? InterestsPerMonth { get; set; }   // null = unlimited
    public bool CanSeeProfileViewers { get; set; }
    public bool CanSeeContactDetails { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsFree { get; set; }
    public bool IsActive { get; set; }
    public int SortOrder { get; set; }
}
