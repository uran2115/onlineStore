using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace sklep.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddProductSpecTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Specs_Products_ProductId",
                schema: "dbo",
                table: "Specs");

            migrationBuilder.DropIndex(
                name: "IX_Specs_ProductId",
                schema: "dbo",
                table: "Specs");

            migrationBuilder.AlterColumn<string>(
                name: "ProductId",
                schema: "dbo",
                table: "Specs",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                schema: "dbo",
                table: "Reviews",
                type: "nvarchar(450)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)");

            migrationBuilder.CreateTable(
                name: "ProductSpecs",
                schema: "dbo",
                columns: table => new
                {
                    ProductSpecId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ProductId = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    SpecId = table.Column<string>(type: "nvarchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProductSpec", x => x.ProductSpecId);
                    table.ForeignKey(
                        name: "FK_ProductSpecs_Products_ProductId",
                        column: x => x.ProductId,
                        principalSchema: "dbo",
                        principalTable: "Products",
                        principalColumn: "ProductId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ProductSpecs_Specs_SpecId",
                        column: x => x.SpecId,
                        principalSchema: "dbo",
                        principalTable: "Specs",
                        principalColumn: "SpecId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProductSpecs_ProductId",
                schema: "dbo",
                table: "ProductSpecs",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_ProductSpecs_SpecId",
                schema: "dbo",
                table: "ProductSpecs",
                column: "SpecId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProductSpecs",
                schema: "dbo");

            migrationBuilder.AlterColumn<string>(
                name: "ProductId",
                schema: "dbo",
                table: "Specs",
                type: "nvarchar(450)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                schema: "dbo",
                table: "Reviews",
                type: "nvarchar(450)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(450)",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Specs_ProductId",
                schema: "dbo",
                table: "Specs",
                column: "ProductId");

            migrationBuilder.AddForeignKey(
                name: "FK_Specs_Products_ProductId",
                schema: "dbo",
                table: "Specs",
                column: "ProductId",
                principalSchema: "dbo",
                principalTable: "Products",
                principalColumn: "ProductId",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
