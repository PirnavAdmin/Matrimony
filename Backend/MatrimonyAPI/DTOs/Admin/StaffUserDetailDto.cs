namespace MatrimonyAPI.DTOs.Admin;

// What Support/Admin see when they look up one user: the summary plus the current plan.
public class StaffUserDetailDto : UserSummaryDto
{
    public CurrentPlanDto CurrentPlan { get; set; } = new();
}

public class CurrentPlanDto
{
    public int PlanId { get; set; }
    public string Name { get; set; } = "";

    // When the paid plan ends (UTC). Null for the Free plan (it never ends).
    public DateTime? EndUtc { get; set; }
}
