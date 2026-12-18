// Module owner: Pavitra Kotyada
// One person who viewed my profile (shown to Gold and Platinum members).

namespace MatrimonyAPI.DTOs.Profile;

public class ProfileViewerDto
{
    public int UserId { get; set; }
    public int ProfileId { get; set; }
    public string FullName { get; set; } = "";
    public int Age { get; set; }
    public string Location { get; set; } = "";
    public string? PhotoUrl { get; set; }
    public DateTime ViewedAt { get; set; }
}
