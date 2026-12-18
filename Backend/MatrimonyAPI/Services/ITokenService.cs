using MatrimonyAPI.Models;

namespace MatrimonyAPI.Services;

// Contract for the class that creates JWT tokens.
public interface ITokenService
{
    // Returns the token text and the time it expires (UTC).
    (string Token, DateTime ExpiresAt) CreateToken(AppUser user);
}
