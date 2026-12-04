using System.IO;
using System.Text.Json;
using NUnit.Framework;

namespace OrderKit.Tests;

[TestFixture]
public sealed class CompliancePartialTests
{
    [Test]
    public void Students_sample_json_contains_fake_student_id()
    {
        var path = Path.Combine(
            TestContext.CurrentContext.TestDirectory,
            "..",
            "..",
            "..",
            "..",
            "..",
            "compliance-fixtures",
            "students.sample.json");
        path = Path.GetFullPath(path);
        var json = File.ReadAllText(path);
        using var doc = JsonDocument.Parse(json);
        Assert.That(doc.RootElement[0].GetProperty("studentId").GetString(), Is.EqualTo("STU-90001"));
    }
}