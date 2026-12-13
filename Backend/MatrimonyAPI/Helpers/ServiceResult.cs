namespace MatrimonyAPI.Helpers;

// What happened inside a service method.
// The controller turns this into the matching HTTP status code.
public enum ServiceStatus
{
    Success,         // 200 / 201
    BadRequest,      // 400 - the input breaks a business rule
    Unauthorized,    // 401 - wrong email or password
    UpgradeRequired, // 402 - the user's plan does not include this feature
    Forbidden,       // 403 - the record exists but belongs to someone else / blocked account
    NotFound,        // 404 - the record does not exist
    Conflict,        // 409 - duplicate (email already used, interest already sent ...)
    Locked,          // 423 - too many wrong passwords, try later
    TooManyRequests  // 429 - too many requests in a short time
}

// Every service method returns a ServiceResult<T>.
// Services never return HTTP responses themselves; that is the controller's job.
// Example:
//   return ServiceResult<ProfileResponseDto>.NotFound("Profile not found.");
//   return ServiceResult<ProfileResponseDto>.Ok(dto);
public class ServiceResult<T>
{
    public ServiceStatus Status { get; private set; }
    public T? Data { get; private set; }
    public string Message { get; private set; } = "";

    // Optional extra error details for the response body
    // (for example { code = "locked", lockoutEndUtc = ... } on a locked login).
    public object? Extra { get; private set; }

    public bool IsSuccess => Status == ServiceStatus.Success;

    public static ServiceResult<T> Ok(T data) =>
        new() { Status = ServiceStatus.Success, Data = data };

    public static ServiceResult<T> BadRequest(string message) =>
        new() { Status = ServiceStatus.BadRequest, Message = message };

    public static ServiceResult<T> Unauthorized(string message, object? extra = null) =>
        new() { Status = ServiceStatus.Unauthorized, Message = message, Extra = extra };

    public static ServiceResult<T> UpgradeRequired(string message) =>
        new() { Status = ServiceStatus.UpgradeRequired, Message = message };

    public static ServiceResult<T> Forbidden(string message, object? extra = null) =>
        new() { Status = ServiceStatus.Forbidden, Message = message, Extra = extra };

    public static ServiceResult<T> NotFound(string message) =>
        new() { Status = ServiceStatus.NotFound, Message = message };

    public static ServiceResult<T> Conflict(string message) =>
        new() { Status = ServiceStatus.Conflict, Message = message };

    public static ServiceResult<T> Locked(string message, object? extra = null) =>
        new() { Status = ServiceStatus.Locked, Message = message, Extra = extra };

    public static ServiceResult<T> TooManyRequests(string message) =>
        new() { Status = ServiceStatus.TooManyRequests, Message = message };
}
