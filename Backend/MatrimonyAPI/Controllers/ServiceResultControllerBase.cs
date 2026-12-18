// Shared by Praveen's new controllers: turns a ServiceResult into the matching HTTP response.

using MatrimonyAPI.Helpers;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

public abstract class ServiceResultControllerBase : ControllerBase
{
    protected IActionResult ToActionResult<T>(ServiceResult<T> result, int successStatusCode = 200)
    {
        var body = new { message = result.Message };

        return result.Status switch
        {
            ServiceStatus.Success => StatusCode(successStatusCode, result.Data),
            ServiceStatus.BadRequest => BadRequest(body),
            ServiceStatus.UpgradeRequired => StatusCode(402, body),
            ServiceStatus.Forbidden => StatusCode(403, body),
            ServiceStatus.NotFound => NotFound(body),
            ServiceStatus.Conflict => Conflict(body),
            _ => StatusCode(500, body)
        };
    }
}
