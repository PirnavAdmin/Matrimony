namespace MatrimonyAPI.DTOs.Admin;

// The numbers on the admin dashboard (GET /api/admin/dashboard).
public class DashboardDto
{
    // Members (accounts with role User). Staff accounts are not counted.
    public int TotalUsers { get; set; }
    public int NewUsersThisMonth { get; set; }
    public int BlockedUsers { get; set; }

    public List<PlanCountDto> ActiveSubscriptionsByPlan { get; set; } = new();

    // Revenue = sum of payments with Status "Success" (refunded payments are not counted).
    public decimal RevenueThisMonthInr { get; set; }
    public decimal RevenueTotalInr { get; set; }

    public int FailedPaymentsThisMonth { get; set; }
    public int OpenTickets { get; set; }
    public int InProgressTickets { get; set; }
}

public class PlanCountDto
{
    public string Plan { get; set; } = "";
    public int Count { get; set; }
}
