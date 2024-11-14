using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace sklep.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddCartProductQuantity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CartProductPrice",
                schema: "dbo",
                table: "Carts");

            migrationBuilder.DropColumn(
                name: "CartProductQuantity",
                schema: "dbo",
                table: "Carts");

            migrationBuilder.AddColumn<decimal>(
                name: "CartProductPrice",
                schema: "dbo",
                table: "CartProducts",
                type: "decimal(8,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<int>(
                name: "CartProductQuantity",
                schema: "dbo",
                table: "CartProducts",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CartProductPrice",
                schema: "dbo",
                table: "CartProducts");

            migrationBuilder.DropColumn(
                name: "CartProductQuantity",
                schema: "dbo",
                table: "CartProducts");

            migrationBuilder.AddColumn<decimal>(
                name: "CartProductPrice",
                schema: "dbo",
                table: "Carts",
                type: "decimal(8,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<int>(
                name: "CartProductQuantity",
                schema: "dbo",
                table: "Carts",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }
    }
}
