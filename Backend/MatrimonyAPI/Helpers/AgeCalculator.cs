namespace MatrimonyAPI.Helpers;

// Age is never stored in the database because it changes every year.
// We store DateOfBirth and calculate the age when needed.
// Used by the Profile module and the Search module.
public static class AgeCalculator
{
    public static DateOnly Today() => DateOnly.FromDateTime(DateTime.UtcNow);

    public static int CalculateAge(DateOnly dateOfBirth) => CalculateAge(dateOfBirth, Today());

    public static int CalculateAge(DateOnly dateOfBirth, DateOnly today)
    {
        var age = today.Year - dateOfBirth.Year;

        // Birthday not reached yet this year: subtract one.
        if (dateOfBirth > today.AddYears(-age))
        {
            age--;
        }

        return age;
    }
}
