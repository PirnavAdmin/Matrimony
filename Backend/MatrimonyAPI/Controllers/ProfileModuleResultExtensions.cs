// Module owner: Pavitra Kotyada
// Small helper used by the plan, subscription and ticket controllers.
// It turns a ServiceResult (what the service decided) into an HTTP response.
// Keeping it in one place means every controller returns the same status codes.

using MatrimonyAPI.Helpers;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

public static class ProfileModuleResultExtensions
{
    // successStatus is 200 for reads and 201 for "created" endpoints.
    public static IActionResult ToActionResult<T>(this ControllerBase controller, ServiceResult<T> result, int successStatus = 200)
    {
        if (result.IsSuccess)
            return controller.StatusCode(successStatus, result.Data);

        var body = new { message = result.Message };
        return result.Status switch
        {
            ServiceStatus.BadRequest => controller.BadRequest(body),
            ServiceStatus.UpgradeRequired => controller.StatusCode(StatusCodes.Status402PaymentRequired, body),
            ServiceStatus.Forbidden => controller.StatusCode(StatusCodes.Status403Forbidden, body),
            ServiceStatus.NotFound => controller.NotFound(body),
            ServiceStatus.Conflict => controller.Conflict(body),
            ServiceStatus.TooManyRequests => controller.StatusCode(StatusCodes.Status429TooManyRequests, body),
            _ => controller.StatusCode(StatusCodes.Status500InternalServerError, new { message = "Something went wrong." })
        };
    }
}
