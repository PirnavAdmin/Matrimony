using MatrimonyAPI.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace MatrimonyAPI.Data;

// Creates the Admin and Support accounts listed under "SeedAccounts" in
// appsettings.Development.json, if they do not exist yet.
// Program.cs calls this ONLY in Development, so real servers never get known passwords.
public static class DataSeeder
{
    public static async Task SeedStaffAccountsAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var hasher = new PasswordHasher<AppUser>();

        foreach (var account in configuration.GetSection("SeedAccounts").GetChildren())
        {
            var email = (account["Email"] ?? "").Trim().ToLowerInvariant();
            var password = account["Password"] ?? "";
            if (email == "" || password == "")
            {
                continue;
            }

            if (await context.Users.AnyAsync(u => u.Email == email))
            {
                continue; // already created on an earlier run
            }

            var user = new AppUser
            {
                FullName = account["FullName"] ?? email,
                Email = email,
                Role = account["Role"] ?? "User",
                CreatedAt = DateTime.UtcNow
            };
            user.PasswordHash = hasher.HashPassword(user, password);
            context.Users.Add(user);
        }

        await context.SaveChangesAsync();
    }
}
