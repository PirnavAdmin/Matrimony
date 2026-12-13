using MatrimonyAPI.Data;
using Microsoft.AspNetCore.Mvc;

namespace MatrimonyAPI.Controllers;

// Simple controller to check that the API can reach the database.
// URL: GET /api/health/database
[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly AppDbContext _context;

    // The database context is given to us automatically (dependency injection).
    public HealthController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("database")]
    public async Task<IActionResult> CheckDatabase()
    {
        // CanConnectAsync returns true if SQL Server can be reached.
        var canConnect = await _context.Database.CanConnectAsync();

        if (canConnect)
        {
            return Ok(new { message = "Database connected successfully" });
        }

        return StatusCode(500, new { message = "Database connection failed" });
    }
}
