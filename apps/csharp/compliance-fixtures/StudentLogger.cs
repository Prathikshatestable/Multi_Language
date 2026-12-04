namespace OrderKit.ComplianceFixtures;

public static class StudentLogger
{
    public static void LogEnrollment(string email, string dateOfBirth, string studentId)
    {
        Console.WriteLine($"Student {email} born {dateOfBirth} enrolled as {studentId}");
    }
}