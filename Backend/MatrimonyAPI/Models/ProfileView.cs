namespace MatrimonyAPI.Models;

// "Viewer looked at Viewed's profile". One row per pair; ViewedAt is updated on every visit.
// Gold and Platinum members can see who viewed them.
public class ProfileView
{
    public int ProfileViewId { get; set; }

    public int ViewerUserId { get; set; }
    public AppUser Viewer { get; set; } = null!;

    public int ViewedUserId { get; set; }
    public AppUser Viewed { get; set; } = null!;

    public DateTime ViewedAt { get; set; }
}
