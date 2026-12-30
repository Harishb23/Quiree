using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ProLink.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddThemedTemplateCollection : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "ProfileTemplates",
                columns: new[] { "Id", "ArchivedAt", "Audience", "Category", "Description", "Features", "IsActive", "IsPremium", "Key", "Name", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[,]
                {
                    { 28, null, "Personal", "professional", "You on the front page of a magazine, with headlines that slide in and a page that turns.", "Magazine front page\nYour name as the masthead\nHeadlines from your profile\nQR code on the cover\nCustom colours & fonts", true, true, "cover-story", "Cover Story", null, 1, 6 },
                    { 29, null, "Personal", "creator", "Your profile plays like a record: it spins, and the arm moves on to each thing you do.", "Spinning record with your photo\nServices or projects as tracks\nMoving tone arm\nCustom colours & fonts", true, true, "vinyl", "Vinyl", null, 1, 6 },
                    { 30, null, "Personal", "professional", "Your skills as a constellation under a sky of twinkling stars.", "Skills as a constellation\nTwinkling stars\nYour photo as the moon\nCustom colours & fonts", true, true, "night-sky", "Night Sky", null, 1, 6 },
                    { 31, null, "Personal", "creator", "A scrapbook page where photos and notes drop in and a route draws itself.", "Taped photos & notes\nHandwriting\nRoute that draws itself\nCustom colours & fonts", true, true, "travel-journal", "Travel Journal", null, 1, 6 },
                    { 32, null, "Personal", "portfolio", "Everything about you in neat, colourful tiles that pop in one by one.", "Colourful tiles\nOne-tap contact tiles\nMap & QR code tiles\nCustom colours & fonts", true, true, "bento-board", "Bento Board", null, 1, 6 },
                    { 33, null, "Personal", "portfolio", "For architects, engineers and builders: a drawing that builds itself line by line.", "Drawing that builds itself\nFacts in a title block\nQR code in the plan\nCustom colours & fonts", true, true, "blueprint", "Blueprint", null, 1, 6 },
                    { 34, null, "Personal", "professional", "Your studies and jobs as a metro line, with a train on its way to today.", "Career as a metro map\nMoving train\nAwards on their own line\nCustom colours & fonts", true, true, "career-metro", "Career Metro", null, 1, 6 },
                    { 35, null, "Personal", "personal", "You introduce yourself in a chat, and every answer arrives as if it was just typed.", "Chat introduction\nTyping animation\nQuick contact replies\nCustom colours & fonts", true, true, "hello-chat", "Hello Chat", null, 1, 6 },
                    { 36, null, "Business", "restaurant", "A warm shop window for bakeries and cafés, with an awning, rising steam and an Open sign.", "Open / closed sign\nPrice list\nWhatsApp ordering\nOffers, reviews & opening hours\nMap & enquiry", true, true, "morning-bakery", "Morning Bakery", null, 2, 10 },
                    { 37, null, "Business", "business", "For fashion shops and boutiques: full-size photos glide past, a tap on the dot shows the price.", "Full-size photo show\nTap a dot for the price\nCollection cards\nWhatsApp questions\nMap & enquiry", true, true, "lookbook", "Lookbook", null, 2, 10 },
                    { 38, null, "Business", "business", "For jewellers and luxury shops: emerald and gold, with a light that makes the gold sparkle.", "Sparkling gold ring\nCollections with number of pieces\nPrivate viewing request\nGallery & map\nWhatsApp & enquiry", true, true, "jewel-vault", "Jewel Vault", null, 2, 10 },
                    { 39, null, "Business", "business", "For salons, spas and make-up artists: the mirror lights go on and visitors pick a service.", "Mirror with lights\nServices with price & time\nAppointment request on WhatsApp\nReviews & opening hours\nMap & enquiry", true, true, "mirror-salon", "Mirror Salon", null, 2, 10 },
                    { 40, null, "Business", "business", "For grocery, fruit and daily-needs shops: visitors tap a list together and send it to you.", "Shopping list with total\nOrders by WhatsApp\nOffer star\nOpening hours\nMap & enquiry", true, true, "fresh-market", "Fresh Market", null, 2, 10 },
                    { 41, null, "Business", "business", "For doctors, dentists and clinics: a calm heartbeat line and your next open days.", "Next open days\nAppointment request on WhatsApp\nCare & services\nCall button\nMap & enquiry", true, true, "care-clinic", "Care Clinic", null, 2, 10 },
                    { 42, null, "Business", "business", "For gyms, trainers and sports clubs: rings fill up, numbers count and a ribbon runs.", "Animated rings & numbers\nRunning news ribbon\nClasses with price & time\nWhatsApp start button\nMap & enquiry", true, true, "power-gym", "Power Gym", null, 2, 10 },
                    { 43, null, "Business", "business", "For estate agents, builders and interiors: the sun sets and the windows light up.", "Animated evening house\nHomes & services in tabs\nVisit request on WhatsApp\nGallery & map\nEnquiry form", true, true, "dream-home", "Dream Home", null, 2, 10 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 28);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 29);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 30);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 31);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 32);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 33);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 34);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 35);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 36);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 37);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 38);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 39);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 40);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 41);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 42);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 43);
        }
    }
}
