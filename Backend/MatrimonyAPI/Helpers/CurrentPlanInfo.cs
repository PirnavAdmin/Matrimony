using MatrimonyAPI.Models;

namespace MatrimonyAPI.Helpers;

// The plan a user is on right now.
// Plan is never null: users without an active paid subscription are on the Free plan.
public class CurrentPlanInfo
{
    public Plan Plan { get; set; } = null!;

    // The active paid subscription, or null when the user is on Free.
    public Subscription? Subscription { get; set; }
}
