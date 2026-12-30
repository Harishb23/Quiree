using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ProLink.Tests.Infrastructure;

namespace ProLink.Tests.Api;

public sealed class HealthApiTests(TestApp app) : IClassFixture<TestApp>
{
    [Fact]
    public async Task Health_reports_application_status()
    {
        var response = await app.CreateClient().GetAsync("/api/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Healthy", body.GetProperty("status").GetString());
    }

    [Fact]
    public async Task Database_health_reports_reachable_database()
    {
        var response = await app.CreateClient().GetAsync("/api/health/database");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Reachable", body.GetProperty("database").GetString());
    }

    /// <summary>The website and the API have separate addresses; the browser needs these headers for both.</summary>
    [Theory]
    [InlineData("https://quiree.in", "/api/auth/login", true)]
    [InlineData("https://www.quiree.in", "/api/auth/login", true)]
    [InlineData("https://www.quiree.in", "/uploads/profile/photo.jpg", true)]
    [InlineData("https://other.example", "/api/auth/login", false)]
    public async Task Cors_allows_only_the_website(string origin, string path, bool allowed)
    {
        var request = new HttpRequestMessage(HttpMethod.Options, path);
        request.Headers.Add("Origin", origin);
        request.Headers.Add("Access-Control-Request-Method", "POST");
        request.Headers.Add("Access-Control-Request-Headers", "authorization,content-type");

        var response = await app.CreateClient().SendAsync(request);

        Assert.Equal(allowed, response.Headers.TryGetValues("Access-Control-Allow-Origin", out var values));
        if (allowed) Assert.Equal(origin, Assert.Single(values!));
    }
}
