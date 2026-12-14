using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ProLink.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPremiumPlatform : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CancelReason",
                table: "Subscriptions",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CancelledAt",
                table: "Subscriptions",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ReminderSentAt",
                table: "Subscriptions",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ReplacesSubscriptionId",
                table: "Subscriptions",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "SuspendedAt",
                table: "Subscriptions",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SuspendedReason",
                table: "Subscriptions",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "BillingInterval",
                table: "SubscriptionPlans",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "FeatureKeys",
                table: "SubscriptionPlans",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Highlights",
                table: "SubscriptionPlans",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "IsFeatured",
                table: "SubscriptionPlans",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "MaxBusinesses",
                table: "SubscriptionPlans",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.AddColumn<string>(
                name: "PromoLabel",
                table: "SubscriptionPlans",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "PromoPriceInPaise",
                table: "SubscriptionPlans",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Tier",
                table: "SubscriptionPlans",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "ArchivedAt",
                table: "ProfileTemplates",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Audience",
                table: "ProfileTemplates",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Personal");

            migrationBuilder.AddColumn<string>(
                name: "Category",
                table: "ProfileTemplates",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "personal");

            migrationBuilder.AddColumn<string>(
                name: "Features",
                table: "ProfileTemplates",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "PreviewImageUrl",
                table: "ProfileTemplates",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "RequiredTier",
                table: "ProfileTemplates",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "AppearanceJson",
                table: "ProfileModes",
                type: "nvarchar(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Purpose",
                table: "Payments",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "new");

            migrationBuilder.AddColumn<string>(
                name: "ReceiptNumber",
                table: "Payments",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TemplateKey",
                table: "Businesses",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "AdminAuditLogs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    AdminUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Action = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    EntityType = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    EntityId = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Details = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AdminAuditLogs", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PaymentWebhookEvents",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    EventId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    EventType = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    RazorpayOrderId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    RazorpayPaymentId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    PayloadHash = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    Outcome = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    ProcessedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PaymentWebhookEvents", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ProfileAnalyticsEvents",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ModeId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    EventType = table.Column<int>(type: "int", nullable: false),
                    Detail = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: true),
                    VisitorHash = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    OccurredAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProfileAnalyticsEvents", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProfileAnalyticsEvents_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "personal", "", null, 0, 15 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "professional", "", null, 1, 17 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "personal", "", null, 0, 16 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "corporate", "", null, 0, 20 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "creator", "", null, 1, 18 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "portfolio", "", null, 1, 19 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "personal", "", null, 0, 23 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "professional", "", null, 1, 21 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "portfolio", "", null, 1, 22 });

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 10,
                columns: new[] { "ArchivedAt", "Audience", "Category", "Features", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[] { null, "Personal", "professional", "", null, 1, 14 });

            migrationBuilder.InsertData(
                table: "ProfileTemplates",
                columns: new[] { "Id", "ArchivedAt", "Audience", "Category", "Description", "Features", "IsActive", "IsPremium", "Key", "Name", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[,]
                {
                    { 11, null, "Personal", "personal", "A calm, typographic profile that puts your name and story first.", "Profile photo & cover\nContact buttons\nSocial links\nSave contact (vCard)", true, false, "minimal-personal", "Minimal Personal", null, 0, 1 },
                    { 12, null, "Personal", "professional", "Clean two-tone header with experience and skills at a glance.", "Experience timeline\nSkills\nContact buttons\nSave contact (vCard)", true, false, "professional-profile", "Professional Profile", null, 0, 2 },
                    { 13, null, "Personal", "business", "Introduce your business, services and how to reach you.", "Business introduction\nServices list\nWhatsApp & call buttons\nSave contact (vCard)", true, false, "basic-business", "Basic Business Profile", null, 0, 3 },
                    { 14, null, "Personal", "creator", "Link-in-bio style stack of large, tappable social buttons.", "Big social buttons\nShort bio\nContact buttons\nSave contact (vCard)", true, false, "social-profile", "Social Media Profile", null, 0, 4 },
                    { 15, null, "Personal", "portfolio", "A tidy grid of your projects with a short introduction.", "Project grid\nSkills\nContact buttons\nSave contact (vCard)", true, false, "simple-portfolio", "Simple Portfolio", null, 0, 5 },
                    { 16, null, "Personal", "personal", "A classic business card that flips straight into your contact details.", "Business-card layout\nOne-tap contact actions\nSocial links\nSave contact (vCard)", true, false, "contact-card", "Personal Contact Card", null, 0, 6 },
                    { 17, null, "Personal", "professional", "Black, charcoal and gold presentation for leaders and consultants.", "Animated introduction\nAchievements & experience\nProject portfolio\nPremium cover\nCustom colours & fonts", true, true, "executive-elite", "Executive Elite", null, 1, 7 },
                    { 18, null, "Personal", "creator", "Colourful creator hub with video intro, latest work and collaborations.", "Video introduction\nMedia showcase\nCollaborations\nSocial hub\nCustom colours & fonts", true, true, "creator-studio", "Creator Studio", null, 1, 8 },
                    { 19, null, "Personal", "portfolio", "Editorial portfolio with featured work, skills and testimonials.", "Featured projects\nProject gallery\nSkills & achievements\nTestimonials\nCustom colours & fonts", true, true, "portfolio-pro", "Creative Portfolio Pro", null, 1, 9 },
                    { 20, null, "Personal", "personal", "Cinematic cover and refined serif typography for personal brands.", "Cinematic cover\nLuxury typography\nAnimated sections\nPremium colour themes", true, true, "luxury-personal", "Luxury Personal", null, 1, 10 },
                    { 21, null, "Business", "business", "Corporate storefront with services, products, gallery and map.", "Logo & cover\nServices & products\nBusiness gallery\nGoogle Maps location\nWhatsApp & enquiry", true, true, "business-signature", "Business Signature", null, 2, 11 },
                    { 22, null, "Business", "restaurant", "Full-bleed food photography, menu categories, offers and reservations.", "Menu categories & prices\nSpecial offers\nWhatsApp ordering\nTable reservation enquiry\nOpening hours & map", true, true, "restaurant-pro", "Restaurant Pro", null, 2, 12 },
                    { 23, null, "Business", "corporate", "Organisation page with company story, departments and contacts.", "Company information\nDepartments (service groups)\nContact directory\nOrganisation branding", true, true, "corporate-enterprise", "Corporate Enterprise", null, 2, 13 }
                });

            migrationBuilder.UpdateData(
                table: "SubscriptionPlans",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "BillingInterval", "Description", "FeatureKeys", "Highlights", "IsFeatured", "MaxBusinesses", "PromoLabel", "PromoPriceInPaise", "Tier" },
                values: new object[] { 0, "Get started with 2 profile modes and the free template collection.", "basic_customization,basic_qr,vcard", "Free templates\nBasic profile customization\nBasic QR code\nContact sharing & vCard\nBasic social links", false, 1, null, null, 0 });

            migrationBuilder.UpdateData(
                table: "SubscriptionPlans",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "BillingInterval", "Description", "FeatureKeys", "Highlights", "IsFeatured", "MaxBusinesses", "PromoLabel", "PromoPriceInPaise", "Tier" },
                values: new object[] { 1, "Premium personal templates, advanced customization and analytics.", "basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes", "Everything in Free\nAll premium personal templates\nCustom colours, fonts & buttons\nVideo profile\nPremium QR design\nProfile analytics\nUp to 10 profile modes", true, 1, null, null, 1 });

            migrationBuilder.UpdateData(
                table: "SubscriptionPlans",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "BillingInterval", "FeatureKeys", "Highlights", "IsFeatured", "MaxBusinesses", "PromoLabel", "PromoPriceInPaise", "Tier" },
                values: new object[] { 2, "basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes", "Everything in Free\nAll premium personal templates\nCustom colours, fonts & buttons\nVideo profile\nPremium QR design\nProfile analytics\nUp to 10 profile modes", false, 1, null, null, 1 });

            migrationBuilder.InsertData(
                table: "SubscriptionPlans",
                columns: new[] { "Id", "AllowsPremiumTemplates", "BillingInterval", "Code", "Currency", "Description", "DurationDays", "FeatureKeys", "Highlights", "IsActive", "IsFeatured", "MaxBusinesses", "MaxModes", "Name", "PriceInPaise", "PromoLabel", "PromoPriceInPaise", "SortOrder", "Tier" },
                values: new object[,]
                {
                    { 4, true, 1, "business-monthly", "INR", "Business templates, showcase, analytics and multiple business profiles.", 30, "basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes,business_templates,business_showcase,business_analytics,multiple_businesses,team_profiles", "Everything in Pro\nBusiness, restaurant & corporate templates\nProducts & services showcase\nBusiness gallery & enquiries\nBusiness analytics\nUp to 5 business profiles", true, false, 5, 20, "Business Monthly", 59900L, null, null, 4, 2 },
                    { 5, true, 2, "business-yearly", "INR", "Everything in Business, billed yearly (2 months free).", 365, "basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes,business_templates,business_showcase,business_analytics,multiple_businesses,team_profiles", "Everything in Pro\nBusiness, restaurant & corporate templates\nProducts & services showcase\nBusiness gallery & enquiries\nBusiness analytics\nUp to 5 business profiles", true, false, 5, 20, "Business Yearly", 599000L, null, null, 5, 2 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Subscriptions_Status_ExpiresAt",
                table: "Subscriptions",
                columns: new[] { "Status", "ExpiresAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ProfileTemplates_IsActive_Audience_SortOrder",
                table: "ProfileTemplates",
                columns: new[] { "IsActive", "Audience", "SortOrder" });

            migrationBuilder.CreateIndex(
                name: "IX_Payments_Status_CreatedAt",
                table: "Payments",
                columns: new[] { "Status", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_AdminAuditLogs_CreatedAt",
                table: "AdminAuditLogs",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_AdminAuditLogs_EntityType_EntityId",
                table: "AdminAuditLogs",
                columns: new[] { "EntityType", "EntityId" });

            migrationBuilder.CreateIndex(
                name: "IX_PaymentWebhookEvents_CreatedAt",
                table: "PaymentWebhookEvents",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentWebhookEvents_EventId",
                table: "PaymentWebhookEvents",
                column: "EventId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProfileAnalyticsEvents_UserId_EventType_OccurredAt",
                table: "ProfileAnalyticsEvents",
                columns: new[] { "UserId", "EventType", "OccurredAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ProfileAnalyticsEvents_UserId_OccurredAt",
                table: "ProfileAnalyticsEvents",
                columns: new[] { "UserId", "OccurredAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AdminAuditLogs");

            migrationBuilder.DropTable(
                name: "PaymentWebhookEvents");

            migrationBuilder.DropTable(
                name: "ProfileAnalyticsEvents");

            migrationBuilder.DropIndex(
                name: "IX_Subscriptions_Status_ExpiresAt",
                table: "Subscriptions");

            migrationBuilder.DropIndex(
                name: "IX_ProfileTemplates_IsActive_Audience_SortOrder",
                table: "ProfileTemplates");

            migrationBuilder.DropIndex(
                name: "IX_Payments_Status_CreatedAt",
                table: "Payments");

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 15);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 17);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 18);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 19);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 22);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 23);

            migrationBuilder.DeleteData(
                table: "SubscriptionPlans",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "SubscriptionPlans",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DropColumn(
                name: "CancelReason",
                table: "Subscriptions");

            migrationBuilder.DropColumn(
                name: "CancelledAt",
                table: "Subscriptions");

            migrationBuilder.DropColumn(
                name: "ReminderSentAt",
                table: "Subscriptions");

            migrationBuilder.DropColumn(
                name: "ReplacesSubscriptionId",
                table: "Subscriptions");

            migrationBuilder.DropColumn(
                name: "SuspendedAt",
                table: "Subscriptions");

            migrationBuilder.DropColumn(
                name: "SuspendedReason",
                table: "Subscriptions");

            migrationBuilder.DropColumn(
                name: "BillingInterval",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "FeatureKeys",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "Highlights",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "IsFeatured",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "MaxBusinesses",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "PromoLabel",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "PromoPriceInPaise",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "Tier",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "ArchivedAt",
                table: "ProfileTemplates");

            migrationBuilder.DropColumn(
                name: "Audience",
                table: "ProfileTemplates");

            migrationBuilder.DropColumn(
                name: "Category",
                table: "ProfileTemplates");

            migrationBuilder.DropColumn(
                name: "Features",
                table: "ProfileTemplates");

            migrationBuilder.DropColumn(
                name: "PreviewImageUrl",
                table: "ProfileTemplates");

            migrationBuilder.DropColumn(
                name: "RequiredTier",
                table: "ProfileTemplates");

            migrationBuilder.DropColumn(
                name: "AppearanceJson",
                table: "ProfileModes");

            migrationBuilder.DropColumn(
                name: "Purpose",
                table: "Payments");

            migrationBuilder.DropColumn(
                name: "ReceiptNumber",
                table: "Payments");

            migrationBuilder.DropColumn(
                name: "TemplateKey",
                table: "Businesses");

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 1,
                column: "SortOrder",
                value: 2);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 2,
                column: "SortOrder",
                value: 4);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 3,
                column: "SortOrder",
                value: 3);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 4,
                column: "SortOrder",
                value: 7);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 5,
                column: "SortOrder",
                value: 5);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 6,
                column: "SortOrder",
                value: 6);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 7,
                column: "SortOrder",
                value: 10);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 8,
                column: "SortOrder",
                value: 8);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 9,
                column: "SortOrder",
                value: 9);

            migrationBuilder.UpdateData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 10,
                column: "SortOrder",
                value: 1);

            migrationBuilder.UpdateData(
                table: "SubscriptionPlans",
                keyColumn: "Id",
                keyValue: 1,
                column: "Description",
                value: "Get started with 2 profile modes and essential templates.");

            migrationBuilder.UpdateData(
                table: "SubscriptionPlans",
                keyColumn: "Id",
                keyValue: 2,
                column: "Description",
                value: "Up to 10 profile modes and all 10 premium templates.");
        }
    }
}
