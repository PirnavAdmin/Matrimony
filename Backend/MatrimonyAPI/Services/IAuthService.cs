using MatrimonyAPI.DTOs.Auth;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

// Contract for registration, login and "who am I".
// The controller only knows this interface, not the implementation.
public interface IAuthService
{
    Task<ServiceResult<RegisterResponseDto>> RegisterAsync(RegisterRequestDto request);
    Task<ServiceResult<LoginResponseDto>> LoginAsync(LoginRequestDto request);
    Task<ServiceResult<CurrentUserDto>> GetCurrentUserAsync(int userId);
}
