using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace sklep.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderProductQuantity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "OrderProductQuantity",
                schema: "dbo",
                table: "OrderProducts",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "OrderProductQuantity",
                schema: "dbo",
                table: "OrderProducts");
        }
    }
}
