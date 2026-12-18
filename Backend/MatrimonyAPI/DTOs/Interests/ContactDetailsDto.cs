// Response of GET /api/interests/contact/{userId}.

namespace MatrimonyAPI.DTOs.Interests;

public class ContactDetailsDto
{
    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";

    /// <summary>Null when the person did not add a phone number to their profile.</summary>
    public string? Phone { get; set; }
}
