using MatrimonyAPI.DTOs.Search;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface ISearchService
{
    /// <summary>Search profiles for the logged-in user, with filters and paging.</summary>
    Task<ServiceResult<PagedResultDto<SearchResultDto>>> SearchAsync(int currentUserId, SearchFilterDto filter);
}
