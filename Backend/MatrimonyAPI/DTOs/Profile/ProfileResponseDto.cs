// Module owner: Pavitra Kotyada (Profile Management)
// ProfileResponseDto = the JSON we send back. It adds fullName (from the user)
// and age (calculated), and never exposes the password hash or other user data.

namespace MatrimonyAPI.DTOs.Profile;

public class ProfileResponseDto
{
    public int ProfileId { get; set; }
    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public int Age { get; set; }
    public string Gender { get; set; } = "";
    public DateOnly DateOfBirth { get; set; }
    public string? Religion { get; set; }
    public string? Caste { get; set; }
    public string? MotherTongue { get; set; }
    public string MaritalStatus { get; set; } = "";
    public int? HeightCm { get; set; }
    public string Location { get; set; } = "";
    public string Education { get; set; } = "";
    public string Profession { get; set; } = "";
    public string? AnnualIncome { get; set; }
    public string? FatherName { get; set; }
    public string? MotherName { get; set; }
    public int SiblingsCount { get; set; }
    public string? FamilyType { get; set; }
    public string? AboutMe { get; set; }
    public string? PhotoUrl { get; set; }
    public string? Phone { get; set; }
    public DateTime UpdatedAt { get; set; }
}
