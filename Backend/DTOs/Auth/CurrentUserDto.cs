namespace MatrimonyAPI.DTOs.Auth;

// JSON returned by GET /api/auth/me (the logged-in user).
public class CurrentUserDto
{
    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Role { get; set; } = "";

    // true if this user has already created a matrimonial profile.
    public bool HasProfile { get; set; }
}
