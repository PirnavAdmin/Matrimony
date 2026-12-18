using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Helpers;

// Turns a ServiceResult into the matching HTTP response, so every controller of this module
// does it the same way. Usage inside a controller:  return this.ToResponse(result);
public static class AuthResultMapper
{
    public static IActionResult ToResponse<T>(this ControllerBase controller, ServiceResult<T> result, int successStatus = 200)
    {
        if (result.IsSuccess)
        {
            return controller.StatusCode(successStatus, result.Data);
        }

        // If the service gave extra details (for example code + lockoutEndUtc), they already
        // contain the message, so we send them as the whole body. Otherwise: { "message": "..." }.
        object body = result.Extra ?? new { message = result.Message };

        int status = result.Status switch
        {
            ServiceStatus.Unauthorized => StatusCodes.Status401Unauthorized,
            ServiceStatus.UpgradeRequired => StatusCodes.Status402PaymentRequired,
            ServiceStatus.Forbidden => StatusCodes.Status403Forbidden,
            ServiceStatus.NotFound => StatusCodes.Status404NotFound,
            ServiceStatus.Conflict => StatusCodes.Status409Conflict,
            ServiceStatus.Locked => StatusCodes.Status423Locked,
            ServiceStatus.TooManyRequests => StatusCodes.Status429TooManyRequests,
            _ => StatusCodes.Status400BadRequest
        };

        return controller.StatusCode(status, body);
    }
}
