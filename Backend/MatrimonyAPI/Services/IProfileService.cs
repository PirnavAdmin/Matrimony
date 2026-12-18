// Module owner: Pavitra Kotyada (Profile Management)
// The contract of the profile service. The controller only knows this interface.
// Program.cs registers ProfileService for IProfileService automatically.

using MatrimonyAPI.DTOs.Profile;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface IProfileService
{
    Task<ServiceResult<ProfileResponseDto>> GetMyProfileAsync(int userId);
    Task<ServiceResult<ProfileResponseDto>> CreateAsync(int userId, ProfileRequestDto dto);
    Task<ServiceResult<ProfileResponseDto>> UpdateMyProfileAsync(int userId, ProfileRequestDto dto);
    Task<ServiceResult<ProfileResponseDto>> GetByIdAsync(int profileId, int viewerUserId);
    Task<ServiceResult<PhotoUploadResponseDto>> UploadPhotoAsync(int userId, IFormFile? photo);
}
