using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace MatrimonyAPI.Data;

// Saves DateTime values unchanged, and marks them as UTC when they are read back.
// Used by AppDbContext.ConfigureConventions for every DateTime property.
public class UtcDateTimeConverter : ValueConverter<DateTime, DateTime>
{
    public UtcDateTimeConverter()
        : base(
            toDatabase => toDatabase,
            fromDatabase => DateTime.SpecifyKind(fromDatabase, DateTimeKind.Utc))
    {
    }
}
