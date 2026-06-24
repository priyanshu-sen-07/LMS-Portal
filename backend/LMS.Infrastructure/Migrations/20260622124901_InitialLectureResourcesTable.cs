using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LMS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialLectureResourcesTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ResourceLinks_Sections_SectionId",
                table: "ResourceLinks");

            migrationBuilder.DropIndex(
                name: "IX_UserProgresses_UserId_LectureId",
                table: "UserProgresses");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ResourceLinks",
                table: "ResourceLinks");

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

            migrationBuilder.CreateTable(
                name: "LectureResources",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Title = table.Column<string>(type: "text", nullable: false),
                    Url = table.Column<string>(type: "text", nullable: false),
                    LectureId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LectureResources", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LectureResources_Lectures_LectureId",
                        column: x => x.LectureId,
                        principalTable: "Lectures",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_LectureResources_LectureId",
                table: "LectureResources",
                column: "LectureId");

            migrationBuilder.AddForeignKey(
                name: "FK_ResourceLink_Sections_SectionId",
                table: "ResourceLink",
                column: "SectionId",
                principalTable: "Sections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ResourceLink_Sections_SectionId",
                table: "ResourceLink");

            migrationBuilder.DropTable(
                name: "LectureResources");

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

            migrationBuilder.AddPrimaryKey(
                name: "PK_ResourceLinks",
                table: "ResourceLinks",
                column: "Id");

            migrationBuilder.CreateIndex(
                name: "IX_UserProgresses_UserId_LectureId",
                table: "UserProgresses",
                columns: new[] { "UserId", "LectureId" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_ResourceLinks_Sections_SectionId",
                table: "ResourceLinks",
                column: "SectionId",
                principalTable: "Sections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
