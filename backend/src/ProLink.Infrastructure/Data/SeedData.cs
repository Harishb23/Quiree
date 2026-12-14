using Microsoft.EntityFrameworkCore;
using ProLink.Domain.Entities;
using ProLink.Domain.Enums;

namespace ProLink.Infrastructure.Data;

/// <summary>
/// Reference data managed through migrations (templates and subscription plans). Admins can edit both afterwards;
/// seeded values are only the initial configuration.
/// </summary>
internal static class SeedData
{
    private const string FreeFeatures = "basic_customization,basic_qr,vcard";
    private const string ProFeatures =
        FreeFeatures + ",advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes";
    private const string BusinessFeatures =
        ProFeatures + ",business_templates,business_showcase,business_analytics,multiple_businesses,team_profiles";

    public static void Apply(ModelBuilder modelBuilder)
    {
        BusinessSeedData.Apply(modelBuilder);

        modelBuilder.Entity<ProfileTemplate>().HasData(
            // ---- Free collection (new) ----
            T(11, 1, "minimal-personal", "Minimal Personal", "A calm, typographic profile that puts your name and story first.",
                PlanTier.Free, "personal", "Profile photo & cover\nContact buttons\nSocial links\nSave contact (vCard)"),
            T(12, 2, "professional-profile", "Professional Profile", "Clean two-tone header with experience and skills at a glance.",
                PlanTier.Free, "professional", "Experience timeline\nSkills\nContact buttons\nSave contact (vCard)"),
            T(13, 3, "basic-business", "Basic Business Profile", "Introduce your business, services and how to reach you.",
                PlanTier.Free, "business", "Business introduction\nServices list\nWhatsApp & call buttons\nSave contact (vCard)"),
            T(14, 4, "social-profile", "Social Media Profile", "Link-in-bio style stack of large, tappable social buttons.",
                PlanTier.Free, "creator", "Big social buttons\nShort bio\nContact buttons\nSave contact (vCard)"),
            T(15, 5, "simple-portfolio", "Simple Portfolio", "A tidy grid of your projects with a short introduction.",
                PlanTier.Free, "portfolio", "Project grid\nSkills\nContact buttons\nSave contact (vCard)"),
            T(16, 6, "contact-card", "Personal Contact Card", "A classic business card that flips straight into your contact details.",
                PlanTier.Free, "personal", "Business-card layout\nOne-tap contact actions\nSocial links\nSave contact (vCard)"),

            // ---- Premium personal (Pro) ----
            T(17, 7, "executive-elite", "Executive Elite", "Black, charcoal and gold presentation for leaders and consultants.",
                PlanTier.Pro, "professional", "Animated introduction\nAchievements & experience\nProject portfolio\nPremium cover\nCustom colours & fonts"),
            T(18, 8, "creator-studio", "Creator Studio", "Colourful creator hub with video intro, latest work and collaborations.",
                PlanTier.Pro, "creator", "Video introduction\nMedia showcase\nCollaborations\nSocial hub\nCustom colours & fonts"),
            T(19, 9, "portfolio-pro", "Creative Portfolio Pro", "Editorial portfolio with featured work, skills and testimonials.",
                PlanTier.Pro, "portfolio", "Featured projects\nProject gallery\nSkills & achievements\nTestimonials\nCustom colours & fonts"),
            T(20, 10, "luxury-personal", "Luxury Personal", "Cinematic cover and refined serif typography for personal brands.",
                PlanTier.Pro, "personal", "Cinematic cover\nLuxury typography\nAnimated sections\nPremium colour themes"),

            // ---- Business storefront templates (Business plan) ----
            B(21, 11, "business-signature", "Business Signature", "Corporate storefront with services, products, gallery and map.",
                "business", "Logo & cover\nServices & products\nBusiness gallery\nGoogle Maps location\nWhatsApp & enquiry"),
            B(22, 12, "restaurant-pro", "Restaurant Pro", "Full-bleed food photography, menu categories, offers and reservations.",
                "restaurant", "Menu categories & prices\nSpecial offers\nWhatsApp ordering\nTable reservation enquiry\nOpening hours & map"),
            B(23, 13, "corporate-enterprise", "Corporate Enterprise", "Organisation page with company story, departments and contacts.",
                "corporate", "Company information\nDepartments (service groups)\nContact directory\nOrganisation branding"),

            // ---- Original collection (ids and keys are stable; existing profiles keep working) ----
            T(10, 14, "personal-branding", "Classic Professional", "Square portrait with a clean blue name card and contact tiles.", PlanTier.Pro, "professional"),
            T(1, 15, "modern-glass", "Modern Glass", "Violet-blue frosted glass with icon skill tiles.", PlanTier.Free, "personal"),
            T(3, 16, "minimal", "Minimal White", "Crisp white, outline icons and simple skill chips.", PlanTier.Free, "personal"),
            T(2, 17, "premium-dark", "Premium Dark", "Black and gold luxury card with a glowing portrait ring.", PlanTier.Pro, "professional"),
            T(5, 18, "gradient-glass", "Gradient Pro", "Vibrant magenta-purple gradient with service tiles.", PlanTier.Pro, "creator"),
            T(6, 19, "creative-portfolio", "Creative Portfolio", "Artistic cover with a portfolio grid for creatives.", PlanTier.Pro, "portfolio"),
            T(4, 20, "corporate", "Corporate Executive", "Skyline cover, navy accents and an experience focus.", PlanTier.Free, "corporate"),
            T(8, 21, "split-layout", "Modern Split", "Large photo beside a navy panel with contact details.", PlanTier.Pro, "professional"),
            T(9, 22, "neon-tech", "Neon Tech", "Cyber neon glow with stats and a featured project.", PlanTier.Pro, "portfolio"),
            T(7, 23, "elegant-white", "Elegant Personal", "Warm cream and bronze with service tiles and client impact.", PlanTier.Free, "personal"));

        modelBuilder.Entity<SubscriptionPlan>().HasData(
            new SubscriptionPlan
            {
                Id = 1, Code = "free", Name = "Free", Description = "Get started with 2 profile modes and the free template collection.",
                PriceInPaise = 0, Currency = "INR", DurationDays = 0, MaxModes = 2, MaxBusinesses = 1, AllowsPremiumTemplates = false,
                Tier = PlanTier.Free, BillingInterval = BillingInterval.None, FeatureKeys = FreeFeatures,
                Highlights = "Free templates\nBasic profile customization\nBasic QR code\nContact sharing & vCard\nBasic social links",
                IsActive = true, SortOrder = 1
            },
            new SubscriptionPlan
            {
                Id = 2, Code = "pro-monthly", Name = "Pro Monthly", Description = "Premium personal templates, advanced customization and analytics.",
                PriceInPaise = 19900, Currency = "INR", DurationDays = 30, MaxModes = 10, MaxBusinesses = 1, AllowsPremiumTemplates = true,
                Tier = PlanTier.Pro, BillingInterval = BillingInterval.Monthly, FeatureKeys = ProFeatures, IsFeatured = true,
                Highlights = "Everything in Free\nAll premium personal templates\nCustom colours, fonts & buttons\nVideo profile\nPremium QR design\nProfile analytics\nUp to 10 profile modes",
                IsActive = true, SortOrder = 2
            },
            new SubscriptionPlan
            {
                Id = 3, Code = "pro-yearly", Name = "Pro Yearly", Description = "Everything in Pro, billed yearly (2 months free).",
                PriceInPaise = 199000, Currency = "INR", DurationDays = 365, MaxModes = 10, MaxBusinesses = 1, AllowsPremiumTemplates = true,
                Tier = PlanTier.Pro, BillingInterval = BillingInterval.Yearly, FeatureKeys = ProFeatures,
                Highlights = "Everything in Free\nAll premium personal templates\nCustom colours, fonts & buttons\nVideo profile\nPremium QR design\nProfile analytics\nUp to 10 profile modes",
                IsActive = true, SortOrder = 3
            },
            new SubscriptionPlan
            {
                Id = 4, Code = "business-monthly", Name = "Business Monthly", Description = "Business templates, showcase, analytics and multiple business profiles.",
                PriceInPaise = 59900, Currency = "INR", DurationDays = 30, MaxModes = 20, MaxBusinesses = 5, AllowsPremiumTemplates = true,
                Tier = PlanTier.Business, BillingInterval = BillingInterval.Monthly, FeatureKeys = BusinessFeatures,
                Highlights = "Everything in Pro\nBusiness, restaurant & corporate templates\nProducts & services showcase\nBusiness gallery & enquiries\nBusiness analytics\nUp to 5 business profiles",
                IsActive = true, SortOrder = 4
            },
            new SubscriptionPlan
            {
                Id = 5, Code = "business-yearly", Name = "Business Yearly", Description = "Everything in Business, billed yearly (2 months free).",
                PriceInPaise = 599000, Currency = "INR", DurationDays = 365, MaxModes = 20, MaxBusinesses = 5, AllowsPremiumTemplates = true,
                Tier = PlanTier.Business, BillingInterval = BillingInterval.Yearly, FeatureKeys = BusinessFeatures,
                Highlights = "Everything in Pro\nBusiness, restaurant & corporate templates\nProducts & services showcase\nBusiness gallery & enquiries\nBusiness analytics\nUp to 5 business profiles",
                IsActive = true, SortOrder = 5
            });
    }

    private static ProfileTemplate T(int id, int sortOrder, string key, string name, string description, PlanTier tier,
        string category, string features = "") => new()
    {
        Id = id, Key = key, Name = name, Description = description, IsPremium = tier > PlanTier.Free, RequiredTier = tier,
        Category = category, Audience = "Personal", Features = features, IsActive = true, SortOrder = sortOrder
    };

    private static ProfileTemplate B(int id, int sortOrder, string key, string name, string description, string category,
        string features) => new()
    {
        Id = id, Key = key, Name = name, Description = description, IsPremium = true, RequiredTier = PlanTier.Business,
        Category = category, Audience = "Business", Features = features, IsActive = true, SortOrder = sortOrder
    };
}
