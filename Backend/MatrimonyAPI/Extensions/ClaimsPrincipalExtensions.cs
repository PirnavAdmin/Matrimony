using System.Security.Claims;

namespace MatrimonyAPI.Extensions;

// Helper used by every protected controller to find out WHO is calling.
// The JWT token (created at login) carries the user's id.
// Usage inside a controller:  int userId = User.GetUserId();
public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal user)
    {
        // The id can appear under different claim names depending on
        // how the token was read, so we check all common ones.
        var value = user.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? user.FindFirstValue("nameid")
                    ?? user.FindFirstValue("sub");

        if (!int.TryParse(value, out var userId))
        {
            // ExceptionMiddleware turns this into HTTP 401.
            throw new UnauthorizedAccessException("The token does not contain a user id.");
        }

        return userId;
    }
}
