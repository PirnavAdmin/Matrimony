namespace MatrimonyAPI.DTOs.Auth;

// JSON returned after a successful registration (HTTP 201).
// Note: we never send the password or its hash back.
public class RegisterResponseDto
{
    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
}
