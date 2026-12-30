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
            // Shown before the older premium designs (same sort order as the last free one), without renumbering those.
            T(24, 6, "signature-card", "Signature Card", "A shimmering foil card that slides out of its envelope and turns round to your QR code.",
                PlanTier.Pro, "professional", "3D card that follows the finger\nQR code on the back\nEnvelope opening\nFoil in your own colours"),
            T(25, 6, "story-profile", "Story Profile", "Full-screen pages to tap through, like the stories your visitors already know.",
                PlanTier.Pro, "creator", "Tap-through stories\nPlays by itself\nContact buttons on every page\nCustom colours & fonts"),
            T(26, 6, "boarding-pass", "Boarding Pass", "Your profile as a flight ticket with a tear-off stub for the contact.",
                PlanTier.Pro, "personal", "Departure-board name\nTear-off contact stub\nFlying plane route\nCustom colours & fonts"),

            // ---- Themed collection, personal (Pro) ----
            T(28, 6, "cover-story", "Cover Story", "You on the front page of a magazine, with headlines that slide in and a page that turns.",
                PlanTier.Pro, "professional", "Magazine front page\nYour name as the masthead\nHeadlines from your profile\nQR code on the cover\nCustom colours & fonts"),
            T(29, 6, "vinyl", "Vinyl", "Your profile plays like a record: it spins, and the arm moves on to each thing you do.",
                PlanTier.Pro, "creator", "Spinning record with your photo\nServices or projects as tracks\nMoving tone arm\nCustom colours & fonts"),
            T(30, 6, "night-sky", "Night Sky", "Your skills as a constellation under a sky of twinkling stars.",
                PlanTier.Pro, "professional", "Skills as a constellation\nTwinkling stars\nYour photo as the moon\nCustom colours & fonts"),
            T(31, 6, "travel-journal", "Travel Journal", "A scrapbook page where photos and notes drop in and a route draws itself.",
                PlanTier.Pro, "creator", "Taped photos & notes\nHandwriting\nRoute that draws itself\nCustom colours & fonts"),
            T(32, 6, "bento-board", "Bento Board", "Everything about you in neat, colourful tiles that pop in one by one.",
                PlanTier.Pro, "portfolio", "Colourful tiles\nOne-tap contact tiles\nMap & QR code tiles\nCustom colours & fonts"),
            T(33, 6, "blueprint", "Blueprint", "For architects, engineers and builders: a drawing that builds itself line by line.",
                PlanTier.Pro, "portfolio", "Drawing that builds itself\nFacts in a title block\nQR code in the plan\nCustom colours & fonts"),
            T(34, 6, "career-metro", "Career Metro", "Your studies and jobs as a metro line, with a train on its way to today.",
                PlanTier.Pro, "professional", "Career as a metro map\nMoving train\nAwards on their own line\nCustom colours & fonts"),
            T(35, 6, "hello-chat", "Hello Chat", "You introduce yourself in a chat, and every answer arrives as if it was just typed.",
                PlanTier.Pro, "personal", "Chat introduction\nTyping animation\nQuick contact replies\nCustom colours & fonts"),

            // ---- Second themed collection, personal ----
            T(44, 5, "movie-premiere", "Movie Premiere", "You on your own film poster: the projector starts and your projects run past as film.",
                PlanTier.Pro, "professional", "Film poster with your photo\nAwards & certificates as laurels\nProjects on a film strip\nCustom colours & fonts"),
            T(45, 5, "grand-timepiece", "Grand Timepiece", "A luxury watch with the real time on it. Small dials count your years, projects and skills.",
                PlanTier.Pro, "professional", "Watch with the real time\nCounting dials\nYour photo in the dial\nCustom colours & fonts"),
            T(46, 5, "royal-card", "Royal Card", "You as the face card: the cards are dealt, yours turns over and your skills fan out.",
                PlanTier.Pro, "personal", "Your own playing card\nCard that turns over\nSkills as a hand of cards\nCustom colours & fonts"),
            T(47, 5, "sealed-letter", "Sealed Letter", "A personal letter that slides out of its envelope, closed with your own wax seal.",
                PlanTier.Pro, "personal", "Envelope that opens\nHandwritten name\nWax seal with your initials\nCustom colours & fonts"),
            T(48, 5, "neon-nights", "Neon Nights", "Your name as a neon sign on a brick wall, with tubes that flicker on one by one.",
                PlanTier.Pro, "creator", "Neon name & photo arch\nSkills as neon signs\nTubes that flicker on\nCustom colours & fonts"),
            T(49, 5, "the-summit", "The Summit", "Your career as a climb: the sun rises and a flag goes up at each step on the way to the top.",
                PlanTier.Pro, "professional", "Career as a mountain path\nYour photo as the sun\nFlags for studies & jobs\nCustom colours & fonts"),
            T(50, 5, "player-one", "Player One", "Your profile inside a retro game console, with a pixel photo and buttons that work.",
                PlanTier.Pro, "portfolio", "Retro console\nPixel version of your photo\nWorking pad & buttons\nCustom colours & fonts"),
            T(51, 5, "through-the-lens", "Through the Lens", "For photographers, film makers and creators: the shutter opens on your photo.",
                PlanTier.Pro, "creator", "Shutter that opens\nServices on the lens ring\nWork as a strip of negatives\nCustom colours & fonts"),
            T(52, 5, "comic-hero", "Comic Hero", "You are the hero of your own comic page, with a speech bubble and super powers.",
                PlanTier.Pro, "creator", "Comic page with your photo\nSkills as super powers\nSpeech bubble\nCustom colours & fonts"),
            T(53, 5, "art-gallery", "Art Gallery", "You as the main exhibit: the spotlight goes on and your work hangs beside you.",
                PlanTier.Pro, "portfolio", "Gold frame & spotlight\nProjects as paintings\nMuseum name plate\nCustom colours & fonts"),

            // ---- Business storefront templates (Business plan) ----
            B(21, 11, "business-signature", "Business Signature", "Corporate storefront with services, products, gallery and map.",
                "business", "Logo & cover\nServices & products\nBusiness gallery\nGoogle Maps location\nWhatsApp & enquiry"),
            B(22, 12, "restaurant-pro", "Restaurant Pro", "Full-bleed food photography, menu categories, offers and reservations.",
                "restaurant", "Menu categories & prices\nSpecial offers\nWhatsApp ordering\nTable reservation enquiry\nOpening hours & map"),
            B(23, 13, "corporate-enterprise", "Corporate Enterprise", "Organisation page with company story, departments and contacts.",
                "corporate", "Company information\nDepartments (service groups)\nContact directory\nOrganisation branding"),

            B(27, 10, "living-skyline", "Living Skyline", "A city under the real sky of your business, with windows that light up in the evening.",
                "business", "Sky follows your local time\nOpen / closed sign\nServices & products\nGallery & map\nWhatsApp & enquiry"),

            // ---- Themed collection, business: one design per trade ----
            B(36, 10, "morning-bakery", "Morning Bakery", "A warm shop window for bakeries and cafés, with an awning, rising steam and an Open sign.",
                "restaurant", "Open / closed sign\nPrice list\nWhatsApp ordering\nOffers, reviews & opening hours\nMap & enquiry"),
            B(37, 10, "lookbook", "Lookbook", "For fashion shops and boutiques: full-size photos glide past, a tap on the dot shows the price.",
                "business", "Full-size photo show\nTap a dot for the price\nCollection cards\nWhatsApp questions\nMap & enquiry"),
            B(38, 10, "jewel-vault", "Jewel Vault", "For jewellers and luxury shops: emerald and gold, with a light that makes the gold sparkle.",
                "business", "Sparkling gold ring\nCollections with number of pieces\nPrivate viewing request\nGallery & map\nWhatsApp & enquiry"),
            B(39, 10, "mirror-salon", "Mirror Salon", "For salons, spas and make-up artists: the mirror lights go on and visitors pick a service.",
                "business", "Mirror with lights\nServices with price & time\nAppointment request on WhatsApp\nReviews & opening hours\nMap & enquiry"),
            B(40, 10, "fresh-market", "Fresh Market", "For grocery, fruit and daily-needs shops: visitors tap a list together and send it to you.",
                "business", "Shopping list with total\nOrders by WhatsApp\nOffer star\nOpening hours\nMap & enquiry"),
            B(41, 10, "care-clinic", "Care Clinic", "For doctors, dentists and clinics: a calm heartbeat line and your next open days.",
                "business", "Next open days\nAppointment request on WhatsApp\nCare & services\nCall button\nMap & enquiry"),
            B(42, 10, "power-gym", "Power Gym", "For gyms, trainers and sports clubs: rings fill up, numbers count and a ribbon runs.",
                "business", "Animated rings & numbers\nRunning news ribbon\nClasses with price & time\nWhatsApp start button\nMap & enquiry"),
            B(43, 10, "dream-home", "Dream Home", "For estate agents, builders and interiors: the sun sets and the windows light up.",
                "business", "Animated evening house\nHomes & services in tabs\nVisit request on WhatsApp\nGallery & map\nEnquiry form"),

            // ---- Second themed collection, business: one design per trade ----
            B(54, 9, "silver-cloche", "Silver Cloche", "For fine dining and special restaurants: the silver cover lifts and the menu appears.",
                "restaurant", "Silver cover that lifts\nMenu with prices\nTable request on WhatsApp\nReviews & opening hours\nMap & enquiry"),
            B(55, 9, "in-bloom", "In Bloom", "For florists and gift shops: flowers open around your photo and petals drift down.",
                "business", "Flowers that open\nProducts with photo & price\nOrders on WhatsApp\nOffers & opening hours\nMap & enquiry"),
            B(56, 9, "slow-brew", "Slow Brew", "For cafés, tea rooms and roasters: a large cup turns in and the milk becomes latte art.",
                "restaurant", "Latte art that draws itself\nMenu with prices\nOrders on WhatsApp\nReviews & opening hours\nMap & enquiry"),
            B(57, 9, "grand-hotel", "Grand Hotel", "For hotels, resorts and homestays: a golden lift opens its doors to your photo.",
                "business", "Golden lift doors\nRooms as key tags\nRating on the lift dial\nRoom request on WhatsApp\nGallery, map & enquiry"),
            B(58, 9, "brass-plate", "Brass Plate", "For lawyers, accountants and consultants: your name on polished brass, on a heavy door.",
                "corporate", "Brass name plate\nFields of work\nHours of today\nAppointment request on WhatsApp\nMap & enquiry"),
            B(59, 9, "open-road", "Open Road", "For car dealers, garages and rentals: the needle sweeps up to your rating.",
                "business", "Speedometer with your rating\nCars & services with price\nTest drive request on WhatsApp\nReviews & opening hours\nMap & enquiry"),
            B(60, 9, "the-unboxing", "The Unboxing", "For phone, electronics and gadget shops: the box opens and your products float out.",
                "business", "Box that opens\nYour products with price\nQuestions on WhatsApp\nOffers & opening hours\nMap & enquiry"),
            B(61, 9, "golden-invitation", "Golden Invitation", "For wedding planners, halls and decorators: garlands, a turning mandala and an invitation.",
                "business", "Turning mandala & garlands\nPackages with price\nEvent request on WhatsApp\nGallery & reviews\nMap & enquiry"),
            B(62, 9, "chalkboard", "Chalkboard", "For schools, tuition and training centres: chalk writes your name and classes are pinned up.",
                "business", "Chalk that writes & draws\nClasses as pinned notes\nQuestions on WhatsApp\nOpening hours\nMap & enquiry"),
            B(63, 9, "still-water", "Still Water", "For spas, yoga studios and wellness: stones settle and the water ripples at a touch.",
                "business", "Ripples where visitors touch\nTreatments with time & price\nTime request on WhatsApp\nReviews & opening hours\nMap & enquiry"),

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
