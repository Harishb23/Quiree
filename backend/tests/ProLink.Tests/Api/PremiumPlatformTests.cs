using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using ProLink.Application.DTOs;
using ProLink.Domain.Enums;
using ProLink.Infrastructure.Services;
using ProLink.Tests.Infrastructure;

namespace ProLink.Tests.Api;

/// <summary>Entitlements, template tiers, lifecycle (upgrade/cancel/grace/expiry), webhooks, admin and analytics.</summary>
public sealed class PremiumPlatformTests(TestApp app) : IClassFixture<TestApp>
{
    private const int ProMonthly = 2;
    private const int BusinessMonthly = 4;
    // Template ids from SeedData.
    private const int MinimalPersonal = 11;   // Free
    private const int ExecutiveElite = 17;    // Pro
    private const int RestaurantPro = 22;     // Business storefront

    private async Task<SubscriptionStatusDto> BuyAsync(HttpClient client, int planId)
    {
        var order = await (await client.PostAsJsonAsync("/api/subscription/orders", new { planId }))
            .Content.ReadFromJsonAsync<CreateOrderResponse>(TestApp.Json);
        var (paymentId, signature) = app.Razorpay.SimulateCapturedPayment(order!.OrderId);
        var verify = await client.PostAsJsonAsync("/api/subscription/verify",
            new { razorpayOrderId = order.OrderId, razorpayPaymentId = paymentId, razorpaySignature = signature });
        Assert.Equal(HttpStatusCode.OK, verify.StatusCode);
        return (await verify.Content.ReadFromJsonAsync<SubscriptionStatusDto>(TestApp.Json))!;
    }

    private async Task<Guid> CreateModeAsync(HttpClient client, string name = "Main")
    {
        var created = await client.PostAsJsonAsync("/api/modes", ProfileAndModeApiTests.Mode(name));
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        return (await created.Content.ReadFromJsonAsync<ModeDetailDto>(TestApp.Json))!.Id;
    }

    [Fact]
    public async Task Template_catalogue_exposes_tiers_categories_and_locks()
    {
        var (client, _) = await app.RegisterAsync();
        var templates = (await client.GetFromJsonAsync<List<TemplateDto>>("/api/templates", TestApp.Json))!;

        Assert.Contains(templates, t => t.Key == "minimal-personal" && t.RequiredTier == PlanTier.Free && !t.IsLocked);
        Assert.Contains(templates, t => t.Key == "executive-elite" && t.RequiredTier == PlanTier.Pro && t.IsLocked);
        Assert.Contains(templates, t => t.Key == "restaurant-pro" && t.Audience == "Business" && t.Category == "restaurant");

        var details = await client.GetFromJsonAsync<TemplateDto>("/api/templates/executive-elite", TestApp.Json);
        Assert.NotEmpty(details!.Features!);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/templates/does-not-exist")).StatusCode);
    }

    [Fact]
    public async Task Free_user_can_apply_free_but_not_pro_or_business_templates()
    {
        var (client, _) = await app.RegisterAsync();
        var modeId = await CreateModeAsync(client);

        Assert.Equal(HttpStatusCode.OK, (await client.PutAsJsonAsync($"/api/modes/{modeId}/template", new { templateId = MinimalPersonal })).StatusCode);
        Assert.Equal(HttpStatusCode.PaymentRequired, (await client.PutAsJsonAsync($"/api/modes/{modeId}/template", new { templateId = ExecutiveElite })).StatusCode);
        // Business storefront templates can never be applied to a personal mode.
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PutAsJsonAsync($"/api/modes/{modeId}/template", new { templateId = RestaurantPro })).StatusCode);
    }

    [Theory]
    [InlineData(24, "signature-card")]
    [InlineData(25, "story-profile")]
    [InlineData(26, "boarding-pass")]
    [InlineData(28, "cover-story")]
    [InlineData(35, "hello-chat")]
    public async Task Animated_premium_templates_need_pro_and_are_then_shown_to_visitors(int templateId, string key)
    {
        var (client, auth) = await app.RegisterAsync();
        var modeId = await CreateModeAsync(client);
        var url = $"/api/modes/{modeId}/template";
        Assert.Equal(HttpStatusCode.PaymentRequired, (await client.PutAsJsonAsync(url, new { templateId })).StatusCode);

        await BuyAsync(client, ProMonthly);
        Assert.Equal(HttpStatusCode.OK, (await client.PutAsJsonAsync(url, new { templateId })).StatusCode);

        var visitor = await app.CreateClient().GetFromJsonAsync<PublicProfileDto>($"/api/public/{auth.User.PublicSlug}", TestApp.Json);
        Assert.Equal(key, visitor!.Modes[0].TemplateKey);
    }

    [Fact]
    public async Task Themed_collection_is_offered_to_the_right_accounts_and_plans()
    {
        var (client, _) = await app.RegisterAsync();
        var templates = (await client.GetFromJsonAsync<List<TemplateDto>>("/api/templates", TestApp.Json))!;
        string[] personal = ["cover-story", "vinyl", "night-sky", "travel-journal", "bento-board", "blueprint", "career-metro", "hello-chat",
            "movie-premiere", "grand-timepiece", "royal-card", "sealed-letter", "neon-nights", "the-summit", "player-one", "through-the-lens", "comic-hero", "art-gallery"];
        string[] business = ["morning-bakery", "lookbook", "jewel-vault", "mirror-salon", "fresh-market", "care-clinic", "power-gym", "dream-home",
            "silver-cloche", "in-bloom", "slow-brew", "grand-hotel", "brass-plate", "open-road", "the-unboxing", "golden-invitation", "chalkboard", "still-water"];
        Assert.All(personal, key => Assert.Contains(templates, t => t.Key == key && t is { Audience: "Personal", RequiredTier: PlanTier.Pro, IsPremium: true, IsLocked: true }));
        Assert.All(business, key => Assert.Contains(templates, t => t.Key == key && t is { Audience: "Business", RequiredTier: PlanTier.Business, IsPremium: true, IsLocked: true }));
    }

    [Fact]
    public async Task Living_skyline_is_a_storefront_of_the_business_plan()
    {
        var (client, _) = await app.RegisterAsync();
        var modeId = await CreateModeAsync(client);
        await BuyAsync(client, ProMonthly);

        var templates = (await client.GetFromJsonAsync<List<TemplateDto>>("/api/templates", TestApp.Json))!;
        Assert.Contains(templates, t => t is { Key: "living-skyline", Audience: "Business", RequiredTier: PlanTier.Business, IsLocked: true });
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PutAsJsonAsync($"/api/modes/{modeId}/template", new { templateId = 27 })).StatusCode);
    }

    [Fact]
    public async Task Pro_unlocks_pro_templates_and_advanced_customization_but_not_business_templates()
    {
        var (client, _) = await app.RegisterAsync();
        var modeId = await CreateModeAsync(client);

        // Free plan: cover image and hidden sections are fine, colours are not.
        var basic = await client.PutAsJsonAsync($"/api/modes/{modeId}/appearance",
            new { appearance = new { hiddenSections = new[] { "education" } } });
        Assert.Equal(HttpStatusCode.OK, basic.StatusCode);
        var advanced = new { appearance = new { primaryColor = "#C9A227", fontFamily = "playfair" } };
        Assert.Equal(HttpStatusCode.PaymentRequired, (await client.PutAsJsonAsync($"/api/modes/{modeId}/appearance", advanced)).StatusCode);

        var status = await BuyAsync(client, ProMonthly);
        Assert.Equal(PlanTier.Pro, status.Entitlements.Tier);
        Assert.Contains("advanced_customization", status.Entitlements.Features!);
        Assert.Equal("Active", status.DisplayStatus);

        Assert.Equal(HttpStatusCode.OK, (await client.PutAsJsonAsync($"/api/modes/{modeId}/template", new { templateId = ExecutiveElite })).StatusCode);
        var saved = await client.PutAsJsonAsync($"/api/modes/{modeId}/appearance", advanced);
        Assert.Equal(HttpStatusCode.OK, saved.StatusCode);
        Assert.Equal("#C9A227", (await saved.Content.ReadFromJsonAsync<ModeDetailDto>(TestApp.Json))!.Appearance!.PrimaryColor);

        var templates = (await client.GetFromJsonAsync<List<TemplateDto>>("/api/templates", TestApp.Json))!;
        Assert.False(templates.Single(t => t.Key == "executive-elite").IsLocked);
        Assert.True(templates.Single(t => t.Key == "restaurant-pro").IsLocked);
    }

    [Fact]
    public async Task Expired_plan_falls_back_publicly_after_the_grace_period_but_qr_url_never_changes()
    {
        var (client, auth) = await app.RegisterAsync();
        var modeId = await CreateModeAsync(client);
        await BuyAsync(client, ProMonthly);
        await client.PutAsJsonAsync($"/api/modes/{modeId}/template", new { templateId = ExecutiveElite });
        await client.PutAsJsonAsync($"/api/modes/{modeId}/appearance", new { appearance = new { primaryColor = "#112233" } });

        var anonymous = app.CreateClient();
        var before = await anonymous.GetFromJsonAsync<PublicProfileDto>($"/api/public/{auth.User.PublicSlug}", TestApp.Json);
        Assert.Equal("executive-elite", before!.Modes[0].TemplateKey);

        // Expired yesterday: still inside the default 3-day grace period.
        app.Db(db =>
        {
            foreach (var s in db.Subscriptions.Where(s => s.UserId == auth.User.Id)) { s.StartsAt = DateTime.UtcNow.AddDays(-31); s.ExpiresAt = DateTime.UtcNow.AddDays(-1); }
            return db.SaveChanges();
        });
        var grace = await client.GetFromJsonAsync<SubscriptionStatusDto>("/api/subscription", TestApp.Json);
        Assert.True(grace!.Entitlements.InGracePeriod);
        Assert.Equal(PlanTier.Pro, grace.Entitlements.Tier);

        // Past the grace period: premium template and colours are no longer shown to viewers.
        app.Db(db =>
        {
            foreach (var s in db.Subscriptions.Where(s => s.UserId == auth.User.Id)) s.ExpiresAt = DateTime.UtcNow.AddDays(-10);
            return db.SaveChanges();
        });
        var after = await anonymous.GetFromJsonAsync<PublicProfileDto>($"/api/public/{auth.User.PublicSlug}", TestApp.Json);
        Assert.Equal("modern-glass", after!.Modes[0].TemplateKey);
        Assert.Null(after.Modes[0].Appearance?.PrimaryColor);
        Assert.Equal(before.PermanentUrl, after.PermanentUrl);

        // Applying the Pro template again is refused server-side.
        Assert.Equal(HttpStatusCode.PaymentRequired, (await client.PutAsJsonAsync($"/api/modes/{modeId}/template", new { templateId = ExecutiveElite })).StatusCode);
    }

    [Fact]
    public async Task Upgrade_starts_now_with_credit_and_cancel_keeps_access_until_period_end()
    {
        var (client, _) = await app.RegisterAsync();
        await BuyAsync(client, ProMonthly);

        var quote = await client.GetFromJsonAsync<CheckoutQuoteDto>($"/api/subscription/quote/{BusinessMonthly}", TestApp.Json);
        Assert.Equal("upgrade", quote!.Purpose);
        Assert.True(quote.BonusDays > 0);

        var upgraded = await BuyAsync(client, BusinessMonthly);
        Assert.Equal(PlanTier.Business, upgraded.Entitlements.Tier);
        Assert.InRange(upgraded.DaysRemaining!.Value, 31, 45);

        var cancelled = await (await client.PostAsJsonAsync("/api/subscription/cancel", new { reason = "Testing" }))
            .Content.ReadFromJsonAsync<SubscriptionStatusDto>(TestApp.Json);
        Assert.Equal("Cancelled", cancelled!.DisplayStatus);
        Assert.Equal(PlanTier.Business, cancelled.Entitlements.Tier); // still entitled until the period ends

        var history = await client.GetFromJsonAsync<List<PaymentDto>>("/api/subscription/payments", TestApp.Json);
        Assert.Contains(history!, p => p.Purpose == "upgrade" && p.ReceiptNumber != null);
    }

    [Fact]
    public async Task Downgrade_is_scheduled_after_the_current_period()
    {
        var (client, _) = await app.RegisterAsync();
        await BuyAsync(client, BusinessMonthly);
        var quote = await client.GetFromJsonAsync<CheckoutQuoteDto>($"/api/subscription/quote/{ProMonthly}", TestApp.Json);
        Assert.Equal("downgrade", quote!.Purpose);
        Assert.True(quote.StartsAt > DateTime.UtcNow.AddDays(25));

        var status = await BuyAsync(client, ProMonthly);
        Assert.Equal(PlanTier.Business, status.Entitlements.Tier);
        Assert.Equal("Pro Monthly", status.UpcomingPlanName);
    }

    [Fact]
    public async Task Duplicate_webhook_events_are_processed_once()
    {
        var (client, auth) = await app.RegisterAsync();
        var order = await (await client.PostAsJsonAsync("/api/subscription/orders", new { planId = ProMonthly }))
            .Content.ReadFromJsonAsync<CreateOrderResponse>(TestApp.Json);
        var payload = System.Text.Json.JsonSerializer.Serialize(new
        {
            @event = "payment.captured",
            payload = new { payment = new { entity = new { id = "pay_dup1", order_id = order!.OrderId, amount = order.Amount, currency = "INR", status = "captured" } } }
        });
        var anonymous = app.CreateClient();
        for (var i = 0; i < 2; i++)
        {
            var content = new StringContent(payload, Encoding.UTF8, "application/json");
            content.Headers.Add("X-Razorpay-Signature", RazorpayClient.ComputeSignature(payload, TestApp.WebhookSecret));
            content.Headers.Add("X-Razorpay-Event-Id", "evt_duplicate_1");
            Assert.Equal(HttpStatusCode.OK, (await anonymous.PostAsync("/api/subscription/webhook", content)).StatusCode);
        }

        Assert.Equal(1, app.Db(db => db.PaymentWebhookEvents.Count(e => e.EventId == "evt_duplicate_1")));
        Assert.Equal(1, app.Db(db => db.Subscriptions.Count(s => s.UserId == auth.User.Id)));
        // A different event id for the same capture is also harmless: the payment is already captured.
        var replay = new StringContent(payload, Encoding.UTF8, "application/json");
        replay.Headers.Add("X-Razorpay-Signature", RazorpayClient.ComputeSignature(payload, TestApp.WebhookSecret));
        replay.Headers.Add("X-Razorpay-Event-Id", "evt_duplicate_2");
        await anonymous.PostAsync("/api/subscription/webhook", replay);
        Assert.Equal(1, app.Db(db => db.Subscriptions.Count(s => s.UserId == auth.User.Id)));
    }

    [Fact]
    public async Task Webhook_with_wrong_amount_does_not_activate()
    {
        var (client, _) = await app.RegisterAsync();
        var order = await (await client.PostAsJsonAsync("/api/subscription/orders", new { planId = ProMonthly }))
            .Content.ReadFromJsonAsync<CreateOrderResponse>(TestApp.Json);
        var payload = System.Text.Json.JsonSerializer.Serialize(new
        {
            @event = "payment.captured",
            payload = new { payment = new { entity = new { id = "pay_cheap", order_id = order!.OrderId, amount = 100, currency = "INR" } } }
        });
        var content = new StringContent(payload, Encoding.UTF8, "application/json");
        content.Headers.Add("X-Razorpay-Signature", RazorpayClient.ComputeSignature(payload, TestApp.WebhookSecret));
        await app.CreateClient().PostAsync("/api/subscription/webhook", content);

        var status = await client.GetFromJsonAsync<SubscriptionStatusDto>("/api/subscription", TestApp.Json);
        Assert.Equal("free", status!.Entitlements.PlanCode);
    }

    [Fact]
    public async Task Closed_checkout_is_recorded_as_payment_failed()
    {
        var (client, _) = await app.RegisterAsync();
        var order = await (await client.PostAsJsonAsync("/api/subscription/orders", new { planId = ProMonthly }))
            .Content.ReadFromJsonAsync<CreateOrderResponse>(TestApp.Json);
        Assert.Equal(HttpStatusCode.NoContent,
            (await client.PostAsJsonAsync($"/api/subscription/orders/{order!.OrderId}/failed", new { reason = "Card declined" })).StatusCode);
        var status = await client.GetFromJsonAsync<SubscriptionStatusDto>("/api/subscription", TestApp.Json);
        Assert.Equal("PaymentFailed", status!.DisplayStatus);

        // Another user can't touch this order.
        var (other, _) = await app.RegisterAsync();
        Assert.Equal(HttpStatusCode.NotFound, (await other.PostAsJsonAsync($"/api/subscription/orders/{order.OrderId}/failed", new { })).StatusCode);
    }

    [Fact]
    public async Task Business_templates_require_the_business_plan()
    {
        var (owner, _) = await app.RegisterBusinessAsync();
        var created = await owner.PostAsJsonAsync("/api/businesses", BusinessApiTests.Business("Spice Garden"));
        var business = (await created.Content.ReadFromJsonAsync<BusinessDetailDto>(TestApp.Json))!;

        var refused = await owner.PutAsJsonAsync($"/api/businesses/{business.Id}/template", new { templateId = RestaurantPro });
        Assert.Equal(HttpStatusCode.PaymentRequired, refused.StatusCode);

        // A second business needs a plan with more business profiles.
        Assert.Equal(HttpStatusCode.PaymentRequired,
            (await owner.PostAsJsonAsync("/api/businesses", BusinessApiTests.Business("Second Outlet"))).StatusCode);

        await BuyAsync(owner, BusinessMonthly);
        var applied = await owner.PutAsJsonAsync($"/api/businesses/{business.Id}/template", new { templateId = RestaurantPro });
        Assert.Equal(HttpStatusCode.OK, applied.StatusCode);
        Assert.Equal(HttpStatusCode.Created,
            (await owner.PostAsJsonAsync("/api/businesses", BusinessApiTests.Business("Second Outlet"))).StatusCode);

        // A personal template can't be applied to a business.
        Assert.Equal(HttpStatusCode.BadRequest,
            (await owner.PutAsJsonAsync($"/api/businesses/{business.Id}/template", new { templateId = ExecutiveElite })).StatusCode);
    }

    [Fact]
    public async Task Admin_endpoints_require_admin_role_and_writes_are_audited()
    {
        var (user, auth) = await app.RegisterAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await user.GetAsync("/api/admin/analytics")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await app.CreateClient().GetAsync("/api/admin/plans")).StatusCode);

        // Promote and sign in again so the token carries the Admin role.
        app.Db(db => { db.Users.Single(u => u.Id == auth.User.Id).Role = UserRole.Admin; return db.SaveChanges(); });
        var login = await app.CreateClient().PostAsJsonAsync("/api/auth/login", new { email = auth.User.Email, password = "Passw0rd!" });
        var token = (await login.Content.ReadFromJsonAsync<AuthResponse>(TestApp.Json))!.AccessToken;
        var admin = app.CreateClient();
        admin.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var plans = (await admin.GetFromJsonAsync<List<AdminPlanDto>>("/api/admin/plans", TestApp.Json))!;
        var pro = plans.Single(p => p.Code == "pro-monthly");
        var update = await admin.PutAsJsonAsync($"/api/admin/plans/{pro.Id}", new
        {
            code = pro.Code, name = pro.Name, description = pro.Description, price = 299.00m, currency = "INR",
            billingInterval = "Monthly", durationDays = 30, tier = "Pro", maxModes = pro.MaxModes, maxBusinesses = 1,
            features = pro.Features, highlights = pro.Highlights, isActive = true, isFeatured = true, sortOrder = pro.SortOrder
        });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);

        // The new price is used for the next order (prices live in the database, not in code).
        var order = await (await user.PostAsJsonAsync("/api/subscription/orders", new { planId = pro.Id }))
            .Content.ReadFromJsonAsync<CreateOrderResponse>(TestApp.Json);
        Assert.Equal(29900, order!.Amount);

        var badFeature = await admin.PutAsJsonAsync($"/api/admin/plans/{pro.Id}", new
        {
            code = pro.Code, name = pro.Name, price = 299m, currency = "INR", billingInterval = "Monthly", durationDays = 30,
            tier = "Pro", maxModes = 10, maxBusinesses = 1, features = new[] { "not_a_feature" }, isActive = true
        });
        Assert.Equal(HttpStatusCode.BadRequest, badFeature.StatusCode);

        var analytics = await admin.GetFromJsonAsync<AdminAnalyticsDto>("/api/admin/analytics", TestApp.Json);
        Assert.True(analytics!.TotalUsers >= 1);
        var audit = await admin.GetFromJsonAsync<List<AuditLogDto>>("/api/admin/audit", TestApp.Json);
        Assert.Contains(audit!, a => a.Action == "plan.update");
    }

    [Fact]
    public async Task Suspended_subscription_loses_entitlements_until_reactivated()
    {
        var (client, auth) = await app.RegisterAsync();
        await BuyAsync(client, ProMonthly);
        var subscriptionId = app.Db(db => db.Subscriptions.Single(s => s.UserId == auth.User.Id).Id);

        var (adminUser, adminAuth) = await app.RegisterAsync();
        app.Db(db => { db.Users.Single(u => u.Id == adminAuth.User.Id).Role = UserRole.Admin; return db.SaveChanges(); });
        var login = await app.CreateClient().PostAsJsonAsync("/api/auth/login", new { email = adminAuth.User.Email, password = "Passw0rd!" });
        adminUser.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", (await login.Content.ReadFromJsonAsync<AuthResponse>(TestApp.Json))!.AccessToken);

        Assert.Equal(HttpStatusCode.BadRequest,
            (await adminUser.PostAsJsonAsync($"/api/admin/subscriptions/{subscriptionId}/suspend", new { reason = "" })).StatusCode);
        Assert.Equal(HttpStatusCode.OK,
            (await adminUser.PostAsJsonAsync($"/api/admin/subscriptions/{subscriptionId}/suspend", new { reason = "Chargeback" })).StatusCode);
        var suspended = await client.GetFromJsonAsync<SubscriptionStatusDto>("/api/subscription", TestApp.Json);
        Assert.Equal("Suspended", suspended!.DisplayStatus);
        Assert.Equal(PlanTier.Free, suspended.Entitlements.Tier);

        await adminUser.PostAsJsonAsync($"/api/admin/subscriptions/{subscriptionId}/reactivate", new { reason = "Resolved" });
        var restored = await client.GetFromJsonAsync<SubscriptionStatusDto>("/api/subscription", TestApp.Json);
        Assert.Equal(PlanTier.Pro, restored!.Entitlements.Tier);
    }

    [Fact]
    public async Task Profile_analytics_count_real_visits_once_per_day_and_ignore_the_owner()
    {
        var (owner, auth) = await app.RegisterAsync();
        await CreateModeAsync(owner);
        var visitor = app.CreateClient();
        visitor.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)");
        var url = $"/api/public/{auth.User.PublicSlug}/events";

        Assert.Equal(HttpStatusCode.NoContent, (await visitor.PostAsJsonAsync(url, new { type = "ProfileView", direct = true })).StatusCode);
        await visitor.PostAsJsonAsync(url, new { type = "ProfileView", direct = true });            // same visitor, same day
        await visitor.PostAsJsonAsync(url, new { type = "ContactClick", detail = "whatsapp" });
        await owner.PostAsJsonAsync(url, new { type = "ProfileView" });                              // owner: ignored
        await visitor.PostAsJsonAsync("/api/public/nobody-here/events", new { type = "ProfileView" }); // unknown: still 204

        var stats = await owner.GetFromJsonAsync<ProfileAnalyticsDto>("/api/analytics/profile?days=7", TestApp.Json);
        Assert.Equal(1, stats!.Views);
        Assert.Equal(1, stats.DirectOpens);
        Assert.Equal(1, stats.ContactClicks);
        Assert.False(stats.Enabled); // daily chart is a Pro feature; headline numbers are still real

        await BuyAsync(owner, ProMonthly);
        var detailed = await owner.GetFromJsonAsync<ProfileAnalyticsDto>("/api/analytics/profile?days=7", TestApp.Json);
        Assert.True(detailed!.Enabled);
        Assert.Equal(7, detailed.Series.Count);
        Assert.Contains(detailed.TopChannels, c => c.Key == "whatsapp");
    }

    [Fact]
    public async Task Users_cannot_upload_media_to_someone_elses_mode()
    {
        var (owner, _) = await app.RegisterAsync();
        var modeId = await CreateModeAsync(owner);
        var (other, _) = await app.RegisterAsync();

        using var form = new MultipartFormDataContent();
        var png = new ByteArrayContent([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0]);
        png.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        form.Add(png, "file", "cover.png");
        Assert.Equal(HttpStatusCode.NotFound, (await other.PostAsync($"/api/modes/{modeId}/media?kind=cover", form)).StatusCode);
    }
}
