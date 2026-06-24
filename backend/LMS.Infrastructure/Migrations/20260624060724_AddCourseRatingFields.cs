using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LMS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseRatingFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ResourceLink_Sections_SectionId",
                table: "ResourceLink");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ResourceLink",
                table: "ResourceLink");

            migrationBuilder.RenameTable(
                name: "ResourceLink",
                newName: "ResourceLinks");

            migrationBuilder.RenameIndex(
                name: "IX_ResourceLink_SectionId",
                table: "ResourceLinks",
                newName: "IX_ResourceLinks_SectionId");

            migrationBuilder.AddColumn<double>(
                name: "AverageRating",
                table: "Courses",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<int>(
                name: "TotalReviewsCount",
                table: "Courses",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddPrimaryKey(
                name: "PK_ResourceLinks",
                table: "ResourceLinks",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ResourceLinks_Sections_SectionId",
                table: "ResourceLinks",
                column: "SectionId",
                principalTable: "Sections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ResourceLinks_Sections_SectionId",
                table: "ResourceLinks");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ResourceLinks",
                table: "ResourceLinks");

            migrationBuilder.DropColumn(
                name: "AverageRating",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "TotalReviewsCount",
                table: "Courses");

            migrationBuilder.RenameTable(
                name: "ResourceLinks",
                newName: "ResourceLink");

            migrationBuilder.RenameIndex(
                name: "IX_ResourceLinks_SectionId",
                table: "ResourceLink",
                newName: "IX_ResourceLink_SectionId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ResourceLink",
                table: "ResourceLink",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_ResourceLink_Sections_SectionId",
                table: "ResourceLink",
                column: "SectionId",
                principalTable: "Sections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
