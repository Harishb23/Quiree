using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ProLink.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddAnimatedPremiumTemplates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "ProfileTemplates",
                columns: new[] { "Id", "ArchivedAt", "Audience", "Category", "Description", "Features", "IsActive", "IsPremium", "Key", "Name", "PreviewImageUrl", "RequiredTier", "SortOrder" },
                values: new object[,]
                {
                    { 24, null, "Personal", "professional", "A shimmering foil card that slides out of its envelope and turns round to your QR code.", "3D card that follows the finger\nQR code on the back\nEnvelope opening\nFoil in your own colours", true, true, "signature-card", "Signature Card", null, 1, 6 },
                    { 25, null, "Personal", "creator", "Full-screen pages to tap through, like the stories your visitors already know.", "Tap-through stories\nPlays by itself\nContact buttons on every page\nCustom colours & fonts", true, true, "story-profile", "Story Profile", null, 1, 6 },
                    { 26, null, "Personal", "personal", "Your profile as a flight ticket with a tear-off stub for the contact.", "Departure-board name\nTear-off contact stub\nFlying plane route\nCustom colours & fonts", true, true, "boarding-pass", "Boarding Pass", null, 1, 6 },
                    { 27, null, "Business", "business", "A city under the real sky of your business, with windows that light up in the evening.", "Sky follows your local time\nOpen / closed sign\nServices & products\nGallery & map\nWhatsApp & enquiry", true, true, "living-skyline", "Living Skyline", null, 2, 10 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 24);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 25);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 26);

            migrationBuilder.DeleteData(
                table: "ProfileTemplates",
                keyColumn: "Id",
                keyValue: 27);
        }
    }
}
