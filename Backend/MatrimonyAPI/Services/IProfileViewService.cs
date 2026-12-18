// Module owner: Pavitra Kotyada
// "Who viewed me": remember profile visits and list them for Gold / Platinum members.

using MatrimonyAPI.DTOs.Profile;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface IProfileViewService
{
    // Saves "viewer looked at viewed". One row per pair; the time is updated on each visit.
    Task RecordViewAsync(int viewerUserId, int viewedUserId);

    // The people who viewed me, newest first (max 50). 402 if my plan does not include this.
    Task<ServiceResult<List<ProfileViewerDto>>> GetViewersAsync(int userId);
}
