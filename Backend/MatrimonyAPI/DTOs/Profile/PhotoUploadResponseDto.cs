// Module owner: Pavitra Kotyada (Profile Management)
// Returned after a successful photo upload, e.g. { "photoUrl": "/uploads/photos/abc.jpg" }.

namespace MatrimonyAPI.DTOs.Profile;

public class PhotoUploadResponseDto
{
    public string PhotoUrl { get; set; } = "";
}
