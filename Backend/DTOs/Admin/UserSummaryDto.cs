namespace MatrimonyAPI.DTOs.Admin;

// One user as shown in the admin / support screens. Never contains the password hash.
public class UserSummaryDto
{
    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Role { get; set; } = "";
    public bool IsBlocked { get; set; }

    // True only while the 15-minute lock is still running.
    public bool IsLocked { get; set; }
    public DateTime? LockoutEndUtc { get; set; }

    public DateTime CreatedAt { get; set; }

    // "Free", "Gold", "Platinum" ... (Free when there is no active paid plan).
    public string CurrentPlanName { get; set; } = "Free";

    public bool HasProfile { get; set; }
}
