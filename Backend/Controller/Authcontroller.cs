using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MatrimonyAPI.Data;
using MatrimonyAPI.Models;
using MatrimonyAPI.DTOs;
using System.Security.Cryptography;
using System.Text;

namespace MatrimonyAPI.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly MatrimonyDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public AuthController(
            MatrimonyDbContext context,
            IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        // 1. REGISTER USER
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            RegisterRequestDto request)
        {
            var allowedValues = new[]
            {
                "Self", "Son", "Daughter",
                "Brother", "Sister", "Relative", "Friend"
            };

            if (!allowedValues.Contains(
                request.ProfileCreatedFor,
                StringComparer.OrdinalIgnoreCase))
            {
                return BadRequest("Invalid profile type.");
            }

            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.CountryCode == request.CountryCode &&
                    u.MobileNumber == request.MobileNumber);

            if (existingUser != null && existingUser.IsVerified)
            {
                return Conflict("Mobile number already registered.");
            }

            string otp = RandomNumberGenerator
                .GetInt32(100000, 1000000).ToString();

            string otpHash = Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(otp)));

            if (existingUser == null)
            {
                existingUser = new User
                {
                    ProfileCreatedFor = request.ProfileCreatedFor,
                    Name = request.Name,
                    CountryCode = request.CountryCode,
                    MobileNumber = request.MobileNumber
                };

                _context.Users.Add(existingUser);
            }
            else
            {
                existingUser.ProfileCreatedFor = request.ProfileCreatedFor;
                existingUser.Name = request.Name;
            }

            existingUser.OtpHash = otpHash;
            existingUser.OtpExpiresAt = DateTime.UtcNow.AddMinutes(5);

            await _context.SaveChangesAsync();

            var response = new
            {
                message = "Registration initiated. OTP sent.",
                userId = existingUser.Id,
                otpExpiresInMinutes = 5,

                // Development testing only.
                debugOtp = _environment.IsDevelopment() ? otp : null
            };

            return Ok(response);
        }

        // 2. VERIFY OTP
        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp(
            VerifyOtpDto request)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == request.UserId);

            if (user == null)
                return NotFound("User not found.");

            if (user.IsVerified)
                return BadRequest("User already verified.");

            if (user.OtpExpiresAt == null ||
                user.OtpExpiresAt <= DateTime.UtcNow)
            {
                return BadRequest("OTP expired. Please register again.");
            }

            string enteredHash = Convert.ToHexString(
                SHA256.HashData(
                    Encoding.UTF8.GetBytes(request.Otp)));

            if (!CryptographicOperations.FixedTimeEquals(
                Convert.FromHexString(user.OtpHash!),
                Convert.FromHexString(enteredHash)))
            {
                return BadRequest("Invalid OTP.");
            }

            user.IsVerified = true;
            user.OtpHash = null;
            user.OtpExpiresAt = null;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Mobile number verified successfully.",
                userId = user.Id,
                name = user.Name,
                isVerified = user.IsVerified
            });
        }

        // 3. GET USER PROFILE
        [HttpGet("profile/{id}")]
        public async Task<IActionResult> GetProfile(int id)
        {
            var user = await _context.Users
                .Where(u => u.Id == id && u.IsVerified)
                .Select(u => new
                {
                    u.Id,
                    u.ProfileCreatedFor,
                    u.Name,
                    u.CountryCode,
                    u.MobileNumber,
                    u.IsVerified,
                    u.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound("Verified profile not found.");

            return Ok(user);
        }
    }
}