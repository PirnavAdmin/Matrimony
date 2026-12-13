namespace MatrimonyAPI.Helpers;

// The three kinds of account. Use these constants instead of typing the text,
// so a typo becomes a compile error instead of a security hole.
// Usage:  [Authorize(Roles = Roles.User)]   or   [Authorize(Roles = Roles.Staff)]
public static class Roles
{
    public const string User = "User";
    public const string Support = "Support";
    public const string Admin = "Admin";

    // "Admin,Support" means: Admin OR Support may call the endpoint.
    public const string Staff = "Admin,Support";

    public static readonly string[] All = { User, Support, Admin };
}
