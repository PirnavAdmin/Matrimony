namespace MatrimonyAPI.Models;

// A subscription plan (Free, Gold, Platinum ...). Plans are data, so an Admin
// can change prices or add a plan without changing code.
public class Plan
{
    public int PlanId { get; set; }

    /// <summary>Unique display name, e.g. "Gold".</summary>
    public string Name { get; set; } = "";

    public string Description { get; set; } = "";

    /// <summary>Price in Indian Rupees. 0 for the Free plan.</summary>
    public decimal PriceInr { get; set; }

    /// <summary>How long one purchase lasts. 0 for the Free plan (it never expires).</summary>
    public int DurationDays { get; set; }

    /// <summary>Interests a member may send per calendar month. Null = unlimited.</summary>
    public int? InterestsPerMonth { get; set; }

    /// <summary>Feature: see who viewed my profile.</summary>
    public bool CanSeeProfileViewers { get; set; }

    /// <summary>Feature: see email/phone after an interest is accepted.</summary>
    public bool CanSeeContactDetails { get; set; }

    /// <summary>Feature: profile shown first in search with a "Featured" badge.</summary>
    public bool IsFeatured { get; set; }

    /// <summary>Inactive plans cannot be bought (existing subscriptions keep working).</summary>
    public bool IsActive { get; set; } = true;

    /// <summary>True for exactly one plan: the default Free plan.</summary>
    public bool IsFree { get; set; }

    /// <summary>Display order on the Plans page (smallest first).</summary>
    public int SortOrder { get; set; }
}
