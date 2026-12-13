namespace MatrimonyAPI.Middleware;

// Middleware runs for every request.
// This one catches errors nobody else handled, logs them, and returns
// a simple JSON message instead of a long technical error page.
public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            // Pass the request to the next step (eventually the controller).
            await _next(context);
        }
        catch (UnauthorizedAccessException ex)
        {
            // The token was valid but did not contain the user id.
            _logger.LogWarning(ex, "Unauthorized request to {Path}", context.Request.Path);
            await WriteError(context, StatusCodes.Status401Unauthorized, "Please log in again.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled error for {Method} {Path}",
                context.Request.Method, context.Request.Path);
            await WriteError(context, StatusCodes.Status500InternalServerError,
                "Something went wrong. Please try again.");
        }
    }

    private static async Task WriteError(HttpContext context, int statusCode, string message)
    {
        // If the response is already being sent we cannot change it.
        if (context.Response.HasStarted)
        {
            return;
        }

        context.Response.StatusCode = statusCode;
        await context.Response.WriteAsJsonAsync(new { message });
    }
}
