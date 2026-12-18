// Module owner: Pavitra Kotyada (Profile Management)
// Wrapper class so Swagger can show a file chooser for the upload endpoint.
// The form field name stays "photo".

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Profile;

public class PhotoUploadRequestDto
{
    [Required(ErrorMessage = "Please choose a photo.")]
    public IFormFile Photo { get; set; } = null!;
}
