using System.Text;
using MatrimonyAPI.Data;
using MatrimonyAPI.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

// ---------------------------------------------------------------
// 1. Controllers (our API endpoints)
// ---------------------------------------------------------------
builder.Services.AddControllers();

// ---------------------------------------------------------------
// 2. Swagger: the browser page used to test every API.
//    The "Authorize" button lets you paste a JWT token so you can
//    call protected APIs (profile, search, interests).
// ---------------------------------------------------------------
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "Two Hearts API", Version = "v1" });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "Paste the token returned by POST /api/auth/login (without the word Bearer)."
    });

    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = []
    });
});

// ---------------------------------------------------------------
// 3. Database: AppDbContext talks to SQL Server.
//    The connection string is in appsettings.json.
// ---------------------------------------------------------------
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        sqlOptions => sqlOptions.EnableRetryOnFailure()
    ));

// ---------------------------------------------------------------
// 4. JWT authentication: checks the token sent by the frontend
//    on every request to an API marked with [Authorize].
//    The token itself is CREATED by the Auth module (TokenService).
//    Both use the same "Jwt" settings from appsettings.json.
// ---------------------------------------------------------------
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key is missing in appsettings.json.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });

builder.Services.AddAuthorization();

// ---------------------------------------------------------------
// 5. CORS: allows the frontend to call the API when it is opened
//    with VS Code Live Server (port 5500) instead of from the API.
// ---------------------------------------------------------------
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://127.0.0.1:5500",
                "http://localhost:5500")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// ---------------------------------------------------------------
// 6. Register every service class automatically.
//    Rule: a class in the MatrimonyAPI.Services namespace named
//    "XxxService" is registered for its interface "IXxxService".
//    Example: AuthService -> IAuthService.
//    Why: each member adds services on their own branch, and nobody
//    has to edit Program.cs, so there are no merge conflicts here.
// ---------------------------------------------------------------
var serviceClasses = typeof(Program).Assembly.GetTypes()
    .Where(t => t.IsClass
             && !t.IsAbstract
             && t.Namespace == "MatrimonyAPI.Services"
             && t.Name.EndsWith("Service"));

foreach (var serviceClass in serviceClasses)
{
    var serviceInterface = serviceClass.GetInterface("I" + serviceClass.Name);
    if (serviceInterface != null)
    {
        builder.Services.AddScoped(serviceInterface, serviceClass);
    }
}

var app = builder.Build();

// Development only: create the Admin and Support test accounts from
// appsettings.Development.json ("SeedAccounts"). Run Update-Database first.
if (app.Environment.IsDevelopment())
{
    try
    {
        await DataSeeder.SeedStaffAccountsAsync(app.Services);
    }
    catch (Exception ex)
    {
        app.Logger.LogWarning(ex, "Could not create the seed accounts. Did you run Update-Database?");
    }
}

// ---------------------------------------------------------------
// Request pipeline: every request passes through these in order.
// ---------------------------------------------------------------

// Catches any unexpected error and returns a clean JSON message.
app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    // Open /swagger in the browser to test the APIs.
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Serve the website (the Frontend folder at the repository root),
// so https://localhost:7274/ opens Frontend/index.html.
var frontendPath = Path.GetFullPath(
    Path.Combine(app.Environment.ContentRootPath, "..", "..", "Frontend"));

if (Directory.Exists(frontendPath))
{
    var frontendFiles = new PhysicalFileProvider(frontendPath);
    app.UseDefaultFiles(new DefaultFilesOptions { FileProvider = frontendFiles });
    app.UseStaticFiles(new StaticFileOptions { FileProvider = frontendFiles });
}

// Serve wwwroot (uploaded profile photos live in wwwroot/uploads/photos).
app.UseStaticFiles();

app.UseCors("Frontend");

// Authentication (who are you?) must come before Authorization (are you allowed?).
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
