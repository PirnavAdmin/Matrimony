namespace MatrimonyAPI.DTOs.Auth;

// JSON returned after a successful login (HTTP 200).
public class LoginResponseDto
{
    // The JWT. The frontend sends it back in the "Authorization: Bearer ..." header.
    public string Token { get; set; } = "";

    // When the token stops working (UTC).
    public DateTime ExpiresAt { get; set; }

    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Role { get; set; } = "";
}
