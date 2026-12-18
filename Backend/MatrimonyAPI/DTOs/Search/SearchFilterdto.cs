// SearchFilterDto = the query-string values sent to GET /api/search.
// A DTO (Data Transfer Object) carries only what the API needs, not the whole database Model.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Search;

public class SearchFilterDto
{
    [Range(18, 70, ErrorMessage = "MinAge must be between 18 and 70.")]
    public int? MinAge { get; set; }

    [Range(18, 70, ErrorMessage = "MaxAge must be between 18 and 70.")]
    public int? MaxAge { get; set; }

    public string? Gender { get; set; }
    public string? City { get; set; }
    public string? Education { get; set; }
    public string? Profession { get; set; }

    // Paging: which page, and how many rows per page.
    [Range(1, int.MaxValue, ErrorMessage = "PageNumber must be 1 or more.")]
    public int PageNumber { get; set; } = 1;

    [Range(1, 50, ErrorMessage = "PageSize must be between 1 and 50.")]
    public int PageSize { get; set; } = 10;
}
