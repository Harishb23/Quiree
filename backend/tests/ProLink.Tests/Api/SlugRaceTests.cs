using System.Net;
using System.Net.Http.Json;
using ProLink.Application.DTOs;
using ProLink.Application.Interfaces;
using ProLink.Domain.Entities;
using ProLink.Infrastructure.Data;
using ProLink.Tests.Infrastructure;

namespace ProLink.Tests.Api;

/// <summary>
/// Two requests want the same public slug at the same moment: both find it free, and the unique index refuses the
/// second save. BeforeSave puts the other request exactly between the check and the save.
/// </summary>
public sealed class SlugRaceTests(TestApp app) : IClassFixture<TestApp>
{
    private static string NewEmail() => $"{Guid.NewGuid():N}@example.com";

    private Task<HttpResponseMessage> SignUpAsync(string fullName, string email, string? username = null) =>
        app.CreateClient().PostAsJsonAsync("/api/auth/register", new { fullName, email, password = "Passw0rd!", username });

    // ---------------------------------------------------------------------
    // Accounts
    // ---------------------------------------------------------------------

    [Fact]
    public async Task Two_signups_with_the_same_name_both_get_an_account()
    {
        AuthResponse? faster = null;
        app.BeforeSave.Next = async _ => faster = (await app.RegisterAsync(fullName: "Confetti Test")).Auth;

        var (client, slower) = await app.RegisterAsync(fullName: "Confetti Test");

        Assert.Equal("confetti-test", faster!.User.PublicSlug);
        Assert.Matches("^confetti-test-[0-9]+$", slower.User.PublicSlug);
        // The permanent URL is printed as a QR code, so it must follow the slug that was saved in the end.
        Assert.Equal($"{TestApp.PublicBaseUrl}/p/{slower.User.PublicSlug}", slower.User.PublicUrl);
        Assert.Equal(slower.User, await client.GetFromJsonAsync<CurrentUserDto>("/api/auth/me", TestApp.Json));
    }

    [Fact]
    public async Task Google_signup_takes_the_next_slug_too()
    {
        app.Google.Tokens["race-token"] = new GoogleUserInfo("race-subject", NewEmail(), true, "Google Twin", null);
        app.BeforeSave.Next = async _ => await app.RegisterAsync(fullName: "Google Twin");

        var response = await app.CreateClient().PostAsJsonAsync("/api/auth/google", new { idToken = "race-token" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var user = (await response.Content.ReadFromJsonAsync<AuthResponse>(TestApp.Json))!.User;
        Assert.Matches("^google-twin-[0-9]+$", user.PublicSlug);
        Assert.Equal($"{TestApp.PublicBaseUrl}/p/{user.PublicSlug}", user.PublicUrl);
        Assert.True(user.HasGoogle);
    }

    [Fact]
    public async Task A_chosen_username_is_reported_as_taken_and_never_swapped()
    {
        app.BeforeSave.Next = async _ => await app.RegisterAsync(username: "first-come");

        var response = await SignUpAsync("Second Person", NewEmail(), username: "first-come");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Contains("This username is already taken.", await response.Content.ReadAsStringAsync());
    }

    [Theory]
    [InlineData("Same Person", HttpStatusCode.Conflict)] // like a double click: the slug is taken too, so the checks run again
    [InlineData("Other Name", HttpStatusCode.InternalServerError)] // the slug is still free: any other error is passed on
    public async Task The_same_email_never_gets_a_second_account(string secondName, HttpStatusCode expected)
    {
        var email = NewEmail();
        app.BeforeSave.Next = async _ => await app.RegisterAsync(email: email, fullName: "Same Person");

        var response = await SignUpAsync(secondName, email);

        Assert.Equal(expected, response.StatusCode);
        Assert.Equal(1, app.Db(db => db.Users.Count(u => u.Email == email)));
    }

    [Fact]
    public async Task Signup_gives_up_when_every_slug_is_taken()
    {
        var attempts = 0;
        async Task TakeTheSlug(AppDbContext saving)
        {
            attempts++;
            await app.RegisterAsync(username: saving.ChangeTracker.Entries<User>().Single().Entity.PublicSlug);
            app.BeforeSave.Next = TakeTheSlug;
        }

        app.BeforeSave.Next = TakeTheSlug;
        var response = await SignUpAsync("Never Free", NewEmail());
        app.BeforeSave.Next = null;

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.InRange(attempts, 2, 5);
    }

    // ---------------------------------------------------------------------
    // Business profiles
    // ---------------------------------------------------------------------

    [Fact]
    public async Task Two_shops_with_the_same_name_are_both_created()
    {
        var (first, _) = await app.RegisterBusinessAsync();
        var (second, _) = await app.RegisterBusinessAsync();
        app.BeforeSave.Next = async _ =>
            (await first.PostAsJsonAsync("/api/businesses", BusinessApiTests.Business("Twin Shop"))).EnsureSuccessStatusCode();

        var response = await second.PostAsJsonAsync("/api/businesses", BusinessApiTests.Business("Twin Shop"));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var shop = (await response.Content.ReadFromJsonAsync<BusinessDetailDto>(TestApp.Json))!;
        Assert.Equal("twin-shop-2", shop.Slug);
        Assert.Equal(2, shop.WorkingHours.Count);
        Assert.Single(shop.SocialLinks);
    }

    [Fact]
    public async Task One_shop_sent_twice_does_not_get_past_the_plan_limit()
    {
        var (owner, _) = await app.RegisterBusinessAsync(); // the free plan allows one business
        app.BeforeSave.Next = async _ =>
            (await owner.PostAsJsonAsync("/api/businesses", BusinessApiTests.Business("Sent Twice"))).EnsureSuccessStatusCode();

        var response = await owner.PostAsJsonAsync("/api/businesses", BusinessApiTests.Business("Sent Twice"));

        Assert.Equal(HttpStatusCode.PaymentRequired, response.StatusCode);
        Assert.Single((await owner.GetFromJsonAsync<List<BusinessSummaryDto>>("/api/businesses/my-businesses", TestApp.Json))!);
    }
}
