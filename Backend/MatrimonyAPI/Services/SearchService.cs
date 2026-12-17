using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Search;
using MatrimonyAPI.Helpers;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class SearchService : ISearchService
{
    private readonly AppDbContext _db;

    public SearchService(AppDbContext db)
    {
        _db = db;
    }

    // Temporary shape used between the database and the final DTO.
    // We need DateOfBirth here because Age is calculated in C# (not in SQL).
    private sealed class SearchRow
    {
        public int ProfileId { get; set; }
        public int UserId { get; set; }
        public string FullName { get; set; } = "";
        public DateOnly DateOfBirth { get; set; }
        public string Gender { get; set; } = "";
        public string Location { get; set; } = "";
        public string Education { get; set; } = "";
        public string Profession { get; set; } = "";
        public string MaritalStatus { get; set; } = "";
        public int? HeightCm { get; set; }
        public string? PhotoUrl { get; set; }
        public string? InterestStatus { get; set; }
        public bool IsFeatured { get; set; }
    }

    public async Task<ServiceResult<PagedResultDto<SearchResultDto>>> SearchAsync(
        int currentUserId, SearchFilterDto filter)
    {
        if (filter.MinAge.HasValue && filter.MaxAge.HasValue && filter.MinAge > filter.MaxAge)
        {
            return ServiceResult<PagedResultDto<SearchResultDto>>.BadRequest(
                "MinAge cannot be greater than MaxAge.");
        }

        // Step 1: start with all profiles, except my own. AsNoTracking = read-only, faster.
        var query = _db.Profiles
            .AsNoTracking()
            .Where(p => p.UserId != currentUserId)
            .Where(p => p.User.Role == Roles.User); // staff accounts never appear in search

        // "Now" is read once in C#, so SQL just compares dates in the featured subquery below.
        var now = DateTime.UtcNow;

        // Step 2: age filter. Age is not stored, so we turn it into date-of-birth limits.
        // The dates are calculated in C# BEFORE the query, so SQL just compares dates.
        var today = AgeCalculator.Today();

        if (filter.MinAge.HasValue)
        {
            // At least minAge years old: born on or before this date.
            var latestBirthDate = today.AddYears(-filter.MinAge.Value);
            query = query.Where(p => p.DateOfBirth <= latestBirthDate);
        }

        if (filter.MaxAge.HasValue)
        {
            // At most maxAge years old: born after (today minus maxAge+1 years).
            var earliestBirthDate = today.AddYears(-(filter.MaxAge.Value + 1));
            query = query.Where(p => p.DateOfBirth > earliestBirthDate);
        }

        // Step 3: text filters. Skip a filter when the input is empty.
        var gender = filter.Gender?.Trim();
        if (!string.IsNullOrEmpty(gender))
        {
            query = query.Where(p => p.Gender == gender); // exact match
        }

        var city = filter.City?.Trim();
        if (!string.IsNullOrEmpty(city))
        {
            query = query.Where(p => p.Location.Contains(city)); // becomes SQL LIKE '%city%'
        }

        var education = filter.Education?.Trim();
        if (!string.IsNullOrEmpty(education))
        {
            query = query.Where(p => p.Education.Contains(education));
        }

        var profession = filter.Profession?.Trim();
        if (!string.IsNullOrEmpty(profession))
        {
            query = query.Where(p => p.Profession.Contains(profession));
        }

        // Step 4: total number of matches (needed for paging).
        var totalCount = await query.CountAsync();

        // Step 5: sort (featured first), skip earlier pages, take one page, and Select only the needed columns.
        var rows = await query
            // Featured people first. The subquery asks: does this user have an Active subscription
            // that has not ended and whose plan is featured? EF Core puts it inside the same SQL query,
            // so we still make only ONE trip to the database (no loop, no extra query per person).
            .OrderByDescending(p => _db.Subscriptions.Any(s =>
                s.UserId == p.UserId && s.Status == "Active" && s.EndUtc > now && s.Plan.IsFeatured))
            .ThenByDescending(p => p.UpdatedAt)
            .ThenBy(p => p.ProfileId) // tie-breaker so pages are stable
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(p => new SearchRow
            {
                ProfileId = p.ProfileId,
                UserId = p.UserId,
                FullName = p.User.FullName,
                DateOfBirth = p.DateOfBirth,
                Gender = p.Gender,
                Location = p.Location,
                Education = p.Education,
                Profession = p.Profession,
                MaritalStatus = p.MaritalStatus,
                HeightCm = p.HeightCm,
                PhotoUrl = p.PhotoUrl,
                // Status of the interest I sent to this person (null if I sent none).
                InterestStatus = p.User.ReceivedInterests
                    .Where(i => i.SenderId == currentUserId)
                    .Select(i => i.Status)
                    .FirstOrDefault(),
                // Same subquery as the ORDER BY above: is this person on a featured plan right now?
                IsFeatured = _db.Subscriptions.Any(s =>
                    s.UserId == p.UserId && s.Status == "Active" && s.EndUtc > now && s.Plan.IsFeatured)
            })
            .ToListAsync();

        // Step 6: now we are in memory, so we can calculate Age with normal C# code.
        var items = rows.Select(r => new SearchResultDto
        {
            ProfileId = r.ProfileId,
            UserId = r.UserId,
            FullName = r.FullName,
            Age = AgeCalculator.CalculateAge(r.DateOfBirth, today),
            Gender = r.Gender,
            Location = r.Location,
            Education = r.Education,
            Profession = r.Profession,
            MaritalStatus = r.MaritalStatus,
            HeightCm = r.HeightCm,
            PhotoUrl = r.PhotoUrl,
            InterestStatus = r.InterestStatus,
            IsFeatured = r.IsFeatured
        }).ToList();

        var result = new PagedResultDto<SearchResultDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize,
            TotalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize)
        };

        return ServiceResult<PagedResultDto<SearchResultDto>>.Ok(result);
    }
}
