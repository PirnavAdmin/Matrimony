// Module owner: Pavitra Kotyada (Profile Management)
// ProfileService holds all the business rules for profiles.
// It never returns HTTP responses; it returns ServiceResult and the controller converts it.

using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Profile;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

public class ProfileService : IProfileService
{
    private const long MaxPhotoBytes = 2 * 1024 * 1024; // 2 MB
    private const string PhotoUrlPrefix = "/uploads/photos/";

    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;
    private readonly IProfileViewService _profileViewService;

    public ProfileService(AppDbContext db, IWebHostEnvironment env, IProfileViewService profileViewService)
    {
        _db = db;
        _env = env;
        _profileViewService = profileViewService;
    }

    public async Task<ServiceResult<ProfileResponseDto>> GetMyProfileAsync(int userId)
    {
        // AsNoTracking = read only, faster, because we do not change this data.
        var profile = await _db.Profiles
            .AsNoTracking()
            .Include(p => p.User)
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile == null)
            return ServiceResult<ProfileResponseDto>.NotFound("You have not created a profile yet.");

        return ServiceResult<ProfileResponseDto>.Ok(ToResponse(profile));
    }

    public async Task<ServiceResult<ProfileResponseDto>> CreateAsync(int userId, ProfileRequestDto dto)
    {
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
            return ServiceResult<ProfileResponseDto>.NotFound("User not found.");

        // One profile per user.
        var exists = await _db.Profiles.AnyAsync(p => p.UserId == userId);
        if (exists)
            return ServiceResult<ProfileResponseDto>.Conflict("You already have a profile. Use update instead.");

        var ageError = ValidateAge(dto);
        if (ageError != null)
            return ServiceResult<ProfileResponseDto>.BadRequest(ageError);

        var profile = new MatrimonialProfile { UserId = userId };
        ApplyDto(profile, dto);
        profile.UpdatedAt = DateTime.UtcNow;

        _db.Profiles.Add(profile);
        await _db.SaveChangesAsync();

        profile.User = user; // so ToResponse can read FullName
        return ServiceResult<ProfileResponseDto>.Ok(ToResponse(profile));
    }

    public async Task<ServiceResult<ProfileResponseDto>> UpdateMyProfileAsync(int userId, ProfileRequestDto dto)
    {
        // Tracked (no AsNoTracking) because we are going to change it.
        var profile = await _db.Profiles
            .Include(p => p.User)
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile == null)
            return ServiceResult<ProfileResponseDto>.NotFound("You have not created a profile yet.");

        var ageError = ValidateAge(dto);
        if (ageError != null)
            return ServiceResult<ProfileResponseDto>.BadRequest(ageError);

        ApplyDto(profile, dto);
        profile.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return ServiceResult<ProfileResponseDto>.Ok(ToResponse(profile));
    }

    public async Task<ServiceResult<ProfileResponseDto>> GetByIdAsync(int profileId, int viewerUserId)
    {
        var profile = await _db.Profiles
            .AsNoTracking()
            .Include(p => p.User)
            .FirstOrDefaultAsync(p => p.ProfileId == profileId);

        if (profile == null)
            return ServiceResult<ProfileResponseDto>.NotFound("Profile not found.");

        // Remember that this person looked at the profile ("who viewed me").
        // RecordViewAsync ignores the case where you look at your own profile.
        await _profileViewService.RecordViewAsync(viewerUserId, profile.UserId);

        var response = ToResponse(profile);
        // The phone number is private. Other members get it only through
        // GET /api/interests/contact/{userId} (Platinum + accepted interest).
        if (profile.UserId != viewerUserId)
            response.Phone = null;

        return ServiceResult<ProfileResponseDto>.Ok(response);
    }

    public async Task<ServiceResult<PhotoUploadResponseDto>> UploadPhotoAsync(int userId, IFormFile? photo)
    {
        // 1. Basic checks on the uploaded file.
        if (photo == null || photo.Length == 0)
            return ServiceResult<PhotoUploadResponseDto>.BadRequest("Please choose a photo to upload.");

        if (photo.Length > MaxPhotoBytes)
            return ServiceResult<PhotoUploadResponseDto>.BadRequest("The photo must be 2 MB or smaller.");

        var extension = Path.GetExtension(photo.FileName).ToLowerInvariant();
        var isPng = extension == ".png";
        var isJpeg = extension == ".jpg" || extension == ".jpeg";
        if (!isPng && !isJpeg)
            return ServiceResult<PhotoUploadResponseDto>.BadRequest("Only .jpg, .jpeg and .png photos are allowed.");

        // 2. Check the first bytes: a renamed file (e.g. virus.exe -> a.jpg) is rejected.
        var header = new byte[8];
        int read;
        await using (var stream = photo.OpenReadStream())
        {
            read = await stream.ReadAsync(header.AsMemory(0, header.Length));
        }

        var looksLikeJpeg = read >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF;
        var looksLikePng = read >= 4 && header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47;

        if ((isJpeg && !looksLikeJpeg) || (isPng && !looksLikePng))
            return ServiceResult<PhotoUploadResponseDto>.BadRequest("The file is not a valid JPG or PNG image.");

        // 3. The user must have a profile to attach the photo to.
        var profile = await _db.Profiles.FirstOrDefaultAsync(p => p.UserId == userId);
        if (profile == null)
            return ServiceResult<PhotoUploadResponseDto>.NotFound("Create your profile before uploading a photo.");

        // 4. Save the file with a random name (never trust the client's file name).
        var photosFolder = GetPhotosFolder();
        Directory.CreateDirectory(photosFolder);

        var newFileName = Guid.NewGuid() + extension;
        var newPath = Path.Combine(photosFolder, newFileName);
        await using (var target = new FileStream(newPath, FileMode.Create))
        {
            await photo.CopyToAsync(target);
        }

        // 5. Remember the old photo, store the new URL, then delete the old file.
        var oldPhotoUrl = profile.PhotoUrl;
        profile.PhotoUrl = PhotoUrlPrefix + newFileName;
        profile.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        DeleteOldPhoto(oldPhotoUrl, photosFolder);

        return ServiceResult<PhotoUploadResponseDto>.Ok(new PhotoUploadResponseDto { PhotoUrl = profile.PhotoUrl });
    }

    // ---------------- helpers ----------------

    private string GetPhotosFolder()
    {
        var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        return Path.Combine(webRoot, "uploads", "photos");
    }

    // Deletes the previous photo, but only if it is really inside the photos folder.
    private static void DeleteOldPhoto(string? oldPhotoUrl, string photosFolder)
    {
        if (string.IsNullOrWhiteSpace(oldPhotoUrl))
            return;

        var fileName = Path.GetFileName(oldPhotoUrl); // drops any "../" tricks
        var folderFull = Path.GetFullPath(photosFolder);
        var oldFull = Path.GetFullPath(Path.Combine(folderFull, fileName));

        if (oldFull.StartsWith(folderFull, StringComparison.OrdinalIgnoreCase) && File.Exists(oldFull))
        {
            try { File.Delete(oldFull); }
            catch (IOException) { /* a leftover file is not worth failing the upload */ }
        }
    }

    // Age rules: Male >= 21, Female >= 18, everyone <= 70. Returns an error text or null.
    private static string? ValidateAge(ProfileRequestDto dto)
    {
        var age = AgeCalculator.CalculateAge(dto.DateOfBirth!.Value);
        var minAge = dto.Gender == "Male" ? 21 : 18;

        if (age < minAge)
            return $"Minimum age for {dto.Gender} is {minAge} years.";
        if (age > 70)
            return "Maximum age is 70 years.";
        return null;
    }

    // Copies DTO values into the entity: trims text, and turns empty optional text into null.
    private static void ApplyDto(MatrimonialProfile p, ProfileRequestDto dto)
    {
        p.Gender = dto.Gender.Trim();
        p.DateOfBirth = dto.DateOfBirth!.Value; // [Required] guarantees a value here
        p.Religion = Clean(dto.Religion);
        p.Caste = Clean(dto.Caste);
        p.MotherTongue = Clean(dto.MotherTongue);
        p.MaritalStatus = dto.MaritalStatus.Trim();
        p.HeightCm = dto.HeightCm;
        p.Location = dto.Location.Trim();
        p.Education = dto.Education.Trim();
        p.Profession = dto.Profession.Trim();
        p.AnnualIncome = Clean(dto.AnnualIncome);
        p.FatherName = Clean(dto.FatherName);
        p.MotherName = Clean(dto.MotherName);
        p.SiblingsCount = dto.SiblingsCount;
        p.FamilyType = Clean(dto.FamilyType);
        p.AboutMe = Clean(dto.AboutMe);
        p.Phone = Clean(dto.Phone);
        // PhotoUrl is NOT touched here: only the photo upload changes it.
    }

    private static string? Clean(string? value)
    {
        var trimmed = value?.Trim();
        return string.IsNullOrEmpty(trimmed) ? null : trimmed;
    }

    // Entity -> response DTO. Age is calculated now, never stored.
    private static ProfileResponseDto ToResponse(MatrimonialProfile p) => new()
    {
        ProfileId = p.ProfileId,
        UserId = p.UserId,
        FullName = p.User.FullName,
        Age = AgeCalculator.CalculateAge(p.DateOfBirth),
        Gender = p.Gender,
        DateOfBirth = p.DateOfBirth,
        Religion = p.Religion,
        Caste = p.Caste,
        MotherTongue = p.MotherTongue,
        MaritalStatus = p.MaritalStatus,
        HeightCm = p.HeightCm,
        Location = p.Location,
        Education = p.Education,
        Profession = p.Profession,
        AnnualIncome = p.AnnualIncome,
        FatherName = p.FatherName,
        MotherName = p.MotherName,
        SiblingsCount = p.SiblingsCount,
        FamilyType = p.FamilyType,
        AboutMe = p.AboutMe,
        PhotoUrl = p.PhotoUrl,
        Phone = p.Phone,
        UpdatedAt = p.UpdatedAt
    };
}
