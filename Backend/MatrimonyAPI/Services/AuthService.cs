using MatrimonyAPI.Data;
using MatrimonyAPI.DTOs.Auth;
using MatrimonyAPI.Helpers;
using MatrimonyAPI.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Services;

// All the business logic of the Auth module lives here.
public class AuthService : IAuthService
{
    // One message for both "wrong email" and "wrong password",
    // so an attacker cannot find out which emails are registered.
    private const string InvalidLoginMessage = "Invalid email or password.";
    private const string LockedMessage = "Too many failed attempts. Try again after 15 minutes or contact support.";
    private const string BlockedMessage = "Your account has been blocked. Contact support.";
    private const string DuplicateEmailMessage = "An account with this email already exists.";

    private const int MaxFailedAttempts = 5;  // wrong passwords in a row before the account is locked
    private const int LockoutMinutes = 15;    // how long the lock lasts

    private readonly AppDbContext _context;
    private readonly ITokenService _tokenService;

    // PasswordHasher comes with ASP.NET Core. It adds a random salt and uses PBKDF2.
    private readonly PasswordHasher<AppUser> _passwordHasher = new();

    public AuthService(AppDbContext context, ITokenService tokenService)
    {
        _context = context;
        _tokenService = tokenService;
    }

    public async Task<ServiceResult<RegisterResponseDto>> RegisterAsync(RegisterRequestDto request)
    {
        // Normalize: "  Ravi@Example.com " and "ravi@example.com" are the same email.
        var email = request.Email.Trim().ToLowerInvariant();

        // Check for a duplicate email first (friendly error).
        var emailExists = await _context.Users.AnyAsync(u => u.Email == email);
        if (emailExists)
        {
            return ServiceResult<RegisterResponseDto>.Conflict(DuplicateEmailMessage);
        }

        var user = new AppUser
        {
            FullName = request.FullName.Trim(),
            Email = email,
            Role = Roles.User,
            CreatedAt = DateTime.UtcNow
        };

        // Store only the hash, never the real password.
        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        _context.Users.Add(user);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Two people registered the same email at the same moment:
            // the unique index in the database rejected the second one.
            return ServiceResult<RegisterResponseDto>.Conflict(DuplicateEmailMessage);
        }

        return ServiceResult<RegisterResponseDto>.Ok(new RegisterResponseDto
        {
            UserId = user.UserId,
            FullName = user.FullName,
            Email = user.Email
        });
    }

    public async Task<ServiceResult<LoginResponseDto>> LoginAsync(LoginRequestDto request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var now = DateTime.UtcNow;

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null)
        {
            // Unknown email: same answer as a wrong password. Nothing is locked (there is no account).
            return InvalidLogin();
        }

        // Step 1: is the account locked right now? Then refuse, even if the password is correct.
        if (user.LockoutEndUtc != null && user.LockoutEndUtc > now)
        {
            return ServiceResult<LoginResponseDto>.Locked(LockedMessage, new
            {
                message = LockedMessage,
                code = "locked",
                lockoutEndUtc = user.LockoutEndUtc
            });
        }

        // The lock has run out: forget the old wrong attempts, so counting starts again from 1.
        if (user.LockoutEndUtc != null)
        {
            user.LockoutEndUtc = null;
            user.FailedLoginCount = 0;
        }

        // Step 2: check the password.
        var verify = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (verify == PasswordVerificationResult.Failed)
        {
            // Save the reset above (if any) first.
            await _context.SaveChangesAsync();

            // Add 1 inside the database itself (UPDATE ... SET FailedLoginCount = FailedLoginCount + 1).
            // Reading, adding 1 in C# and saving would let many wrong guesses sent at the
            // same moment all write "1", and the account would never lock.
            await _context.Users
                .Where(u => u.UserId == user.UserId)
                .ExecuteUpdateAsync(s => s.SetProperty(u => u.FailedLoginCount, u => u.FailedLoginCount + 1));

            var failedCount = await _context.Users.AsNoTracking()
                .Where(u => u.UserId == user.UserId)
                .Select(u => u.FailedLoginCount)
                .FirstAsync();

            if (failedCount >= MaxFailedAttempts)
            {
                // 5th wrong password in a row: lock for 15 minutes.
                var lockoutEnd = now.AddMinutes(LockoutMinutes);
                await _context.Users
                    .Where(u => u.UserId == user.UserId && u.LockoutEndUtc == null)
                    .ExecuteUpdateAsync(s => s.SetProperty(u => u.LockoutEndUtc, lockoutEnd));
            }
            return InvalidLogin();
        }

        // Step 3: the password is correct. A blocked account is told only NOW,
        // so a guesser with a wrong password learns nothing.
        if (user.IsBlocked)
        {
            return ServiceResult<LoginResponseDto>.Forbidden(BlockedMessage, new
            {
                message = BlockedMessage,
                code = "blocked"
            });
        }

        // Successful login: reset the counter (and save a fresh hash if the old one used an older format).
        user.FailedLoginCount = 0;
        user.LockoutEndUtc = null;
        if (verify == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
        }
        await _context.SaveChangesAsync();

        var (token, expiresAt) = _tokenService.CreateToken(user);

        return ServiceResult<LoginResponseDto>.Ok(new LoginResponseDto
        {
            Token = token,
            ExpiresAt = expiresAt,
            UserId = user.UserId,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role
        });
    }

    // 401 with code "invalid" (used for a wrong email and for a wrong password).
    private static ServiceResult<LoginResponseDto> InvalidLogin() =>
        ServiceResult<LoginResponseDto>.Unauthorized(InvalidLoginMessage, new
        {
            message = InvalidLoginMessage,
            code = "invalid"
        });

    public async Task<ServiceResult<CurrentUserDto>> GetCurrentUserAsync(int userId)
    {
        var user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == userId);
        if (user == null)
        {
            return ServiceResult<CurrentUserDto>.NotFound("User not found.");
        }

        // Does this user already have a profile row?
        var hasProfile = await _context.Profiles.AnyAsync(p => p.UserId == userId);

        return ServiceResult<CurrentUserDto>.Ok(new CurrentUserDto
        {
            UserId = user.UserId,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role,
            HasProfile = hasProfile
        });
    }
}
