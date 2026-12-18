// Module owner: Pavitra Kotyada (Profile Management)
// ProfileRequestDto = the JSON the client sends to create or update a profile.
// We use a DTO (not the entity) so the client can never set ProfileId, UserId or PhotoUrl.
// [ApiController] checks these attributes automatically and returns HTTP 400 if they fail.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Profile;

public class ProfileRequestDto
{
    [Required(ErrorMessage = "Gender is required.")]
    [RegularExpression("^(Male|Female)$", ErrorMessage = "Gender must be Male or Female.")]
    public string Gender { get; set; } = "";

    // System.Text.Json reads "yyyy-MM-dd" into a DateOnly.
    // It is nullable (DateOnly?) only so [Required] can detect a missing date;
    // a plain DateOnly would silently become 0001-01-01.
    [Required(ErrorMessage = "Date of birth is required.")]
    public DateOnly? DateOfBirth { get; set; }

    [StringLength(50, ErrorMessage = "Religion can have at most 50 characters.")]
    public string? Religion { get; set; }

    [StringLength(50, ErrorMessage = "Caste can have at most 50 characters.")]
    public string? Caste { get; set; }

    [StringLength(50, ErrorMessage = "Mother tongue can have at most 50 characters.")]
    public string? MotherTongue { get; set; }

    [Required(ErrorMessage = "Marital status is required.")]
    [RegularExpression("^(Never Married|Divorced|Widowed|Awaiting Divorce)$",
        ErrorMessage = "Marital status must be Never Married, Divorced, Widowed or Awaiting Divorce.")]
    public string MaritalStatus { get; set; } = "";

    // int? = optional. If it is sent, it must be between 120 and 220.
    [Range(120, 220, ErrorMessage = "Height must be between 120 and 220 cm.")]
    public int? HeightCm { get; set; }

    [Required(ErrorMessage = "Location is required.")]
    [StringLength(100, ErrorMessage = "Location can have at most 100 characters.")]
    public string Location { get; set; } = "";

    [Required(ErrorMessage = "Education is required.")]
    [StringLength(100, ErrorMessage = "Education can have at most 100 characters.")]
    public string Education { get; set; } = "";

    [Required(ErrorMessage = "Profession is required.")]
    [StringLength(100, ErrorMessage = "Profession can have at most 100 characters.")]
    public string Profession { get; set; } = "";

    [StringLength(50, ErrorMessage = "Annual income can have at most 50 characters.")]
    public string? AnnualIncome { get; set; }

    [StringLength(100, ErrorMessage = "Father's name can have at most 100 characters.")]
    public string? FatherName { get; set; }

    [StringLength(100, ErrorMessage = "Mother's name can have at most 100 characters.")]
    public string? MotherName { get; set; }

    [Range(0, 20, ErrorMessage = "Siblings count must be between 0 and 20.")]
    public int SiblingsCount { get; set; }

    // Empty or null is allowed (the regex check skips empty values).
    [RegularExpression("^(Nuclear|Joint)$", ErrorMessage = "Family type must be Nuclear or Joint.")]
    public string? FamilyType { get; set; }

    [StringLength(1000, ErrorMessage = "About me can have at most 1000 characters.")]
    public string? AboutMe { get; set; }

    // Optional Indian mobile number: 10 digits starting with 6, 7, 8 or 9.
    // An empty value skips the check and is saved as "no phone".
    [RegularExpression("^[6-9][0-9]{9}$", ErrorMessage = "Phone must be 10 digits and start with 6, 7, 8 or 9.")]
    public string? Phone { get; set; }
}
