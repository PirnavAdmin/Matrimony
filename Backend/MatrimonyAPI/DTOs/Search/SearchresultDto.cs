// One person shown in the search results (JSON names follow API-CONTRACT.md section 3).

namespace MatrimonyAPI.DTOs.Search;

public class SearchResultDto
{
    public int ProfileId { get; set; }
    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public int Age { get; set; }
    public string Gender { get; set; } = "";
    public string Location { get; set; } = "";
    public string Education { get; set; } = "";
    public string Profession { get; set; } = "";
    public string MaritalStatus { get; set; } = "";
    public int? HeightCm { get; set; }
    public string? PhotoUrl { get; set; }

    /// <summary>Status of the interest I sent to this person, or null if none.</summary>
    public string? InterestStatus { get; set; }

    /// <summary>True when this person has an active plan that includes "Featured" (shown first).</summary>
    public bool IsFeatured { get; set; }
}
