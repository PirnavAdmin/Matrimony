namespace MatrimonyAPI.DTOs.Admin;

// One page of users plus the numbers the frontend needs to draw the pager.
public class PagedUsersDto
{
    public List<UserSummaryDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}
