using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ProLink.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSecondThemedTemplateCollection : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "ProfileTemplates",
                columns: new[] { "Id", "ArchivedAt", "Audience", "Category", "Description", "Features", "IsActive", "IsPremium", "Key", "Name", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[,]
                {
                    { 44, null, "Personal", "professional", "You on your own film poster: the projector starts and your projects run past as film.", "Film poster with your photo\nAwards & certificates as laurels\nProjects on a film strip\nCustom colours & fonts", true, true, "movie-premiere", "Movie Premiere", null, 1, 5 },
                    { 45, null, "Personal", "professional", "A luxury watch with the real time on it. Small dials count your years, projects and skills.", "Watch with the real time\nCounting dials\nYour photo in the dial\nCustom colours & fonts", true, true, "grand-timepiece", "Grand Timepiece", null, 1, 5 },
                    { 46, null, "Personal", "personal", "You as the face card: the cards are dealt, yours turns over and your skills fan out.", "Your own playing card\nCard that turns over\nSkills as a hand of cards\nCustom colours & fonts", true, true, "royal-card", "Royal Card", null, 1, 5 },
                    { 47, null, "Personal", "personal", "A personal letter that slides out of its envelope, closed with your own wax seal.", "Envelope that opens\nHandwritten name\nWax seal with your initials\nCustom colours & fonts", true, true, "sealed-letter", "Sealed Letter", null, 1, 5 },
                    { 48, null, "Personal", "creator", "Your name as a neon sign on a brick wall, with tubes that flicker on one by one.", "Neon name & photo arch\nSkills as neon signs\nTubes that flicker on\nCustom colours & fonts", true, true, "neon-nights", "Neon Nights", null, 1, 5 },
                    { 49, null, "Personal", "professional", "Your career as a climb: the sun rises and a flag goes up at each step on the way to the top.", "Career as a mountain path\nYour photo as the sun\nFlags for studies & jobs\nCustom colours & fonts", true, true, "the-summit", "The Summit", null, 1, 5 },
                    { 50, null, "Personal", "portfolio", "Your profile inside a retro game console, with a pixel photo and buttons that work.", "Retro console\nPixel version of your photo\nWorking pad & buttons\nCustom colours & fonts", true, true, "player-one", "Player One", null, 1, 5 },
                    { 51, null, "Personal", "creator", "For photographers, film makers and creators: the shutter opens on your photo.", "Shutter that opens\nServices on the lens ring\nWork as a strip of negatives\nCustom colours & fonts", true, true, "through-the-lens", "Through the Lens", null, 1, 5 },
                    { 52, null, "Personal", "creator", "You are the hero of your own comic page, with a speech bubble and super powers.", "Comic page with your photo\nSkills as super powers\nSpeech bubble\nCustom colours & fonts", true, true, "comic-hero", "Comic Hero", null, 1, 5 },
                    { 53, null, "Personal", "portfolio", "You as the main exhibit: the spotlight goes on and your work hangs beside you.", "Gold frame & spotlight\nProjects as paintings\nMuseum name plate\nCustom colours & fonts", true, true, "art-gallery", "Art Gallery", null, 1, 5 },
                    { 54, null, "Business", "restaurant", "For fine dining and special restaurants: the silver cover lifts and the menu appears.", "Silver cover that lifts\nMenu with prices\nTable request on WhatsApp\nReviews & opening hours\nMap & enquiry", true, true, "silver-cloche", "Silver Cloche", null, 2, 9 },
                    { 55, null, "Business", "business", "For florists and gift shops: flowers open around your photo and petals drift down.", "Flowers that open\nProducts with photo & price\nOrders on WhatsApp\nOffers & opening hours\nMap & enquiry", true, true, "in-bloom", "In Bloom", null, 2, 9 },
                    { 56, null, "Business", "restaurant", "For cafés, tea rooms and roasters: a large cup turns in and the milk becomes latte art.", "Latte art that draws itself\nMenu with prices\nOrders on WhatsApp\nReviews & opening hours\nMap & enquiry", true, true, "slow-brew", "Slow Brew", null, 2, 9 },
                    { 57, null, "Business", "business", "For hotels, resorts and homestays: a golden lift opens its doors to your photo.", "Golden lift doors\nRooms as key tags\nRating on the lift dial\nRoom request on WhatsApp\nGallery, map & enquiry", true, true, "grand-hotel", "Grand Hotel", null, 2, 9 },
                    { 58, null, "Business", "corporate", "For lawyers, accountants and consultants: your name on polished brass, on a heavy door.", "Brass name plate\nFields of work\nHours of today\nAppointment request on WhatsApp\nMap & enquiry", true, true, "brass-plate", "Brass Plate", null, 2, 9 },
                    { 59, null, "Business", "business", "For car dealers, garages and rentals: the needle sweeps up to your rating.", "Speedometer with your rating\nCars & services with price\nTest drive request on WhatsApp\nReviews & opening hours\nMap & enquiry", true, true, "open-road", "Open Road", null, 2, 9 },
                    { 60, null, "Business", "business", "For phone, electronics and gadget shops: the box opens and your products float out.", "Box that opens\nYour products with price\nQuestions on WhatsApp\nOffers & opening hours\nMap & enquiry", true, true, "the-unboxing", "The Unboxing", null, 2, 9 },
                    { 61, null, "Business", "business", "For wedding planners, halls and decorators: garlands, a turning mandala and an invitation.", "Turning mandala & garlands\nPackages with price\nEvent request on WhatsApp\nGallery & reviews\nMap & enquiry", true, true, "golden-invitation", "Golden Invitation", null, 2, 9 },
                    { 62, null, "Business", "business", "For schools, tuition and training centres: chalk writes your name and classes are pinned up.", "Chalk that writes & draws\nClasses as pinned notes\nQuestions on WhatsApp\nOpening hours\nMap & enquiry", true, true, "chalkboard", "Chalkboard", null, 2, 9 },
                    { 63, null, "Business", "business", "For spas, yoga studios and wellness: stones settle and the water ripples at a touch.", "Ripples where visitors touch\nTreatments with time & price\nTime request on WhatsApp\nReviews & opening hours\nMap & enquiry", true, true, "still-water", "Still Water", null, 2, 9 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 44);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 45);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 46);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 47);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 48);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 49);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 50);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 51);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 52);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 53);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 54);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 55);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 56);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 57);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 58);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 59);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 60);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 61);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 62);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 63);
        }
    }
}
