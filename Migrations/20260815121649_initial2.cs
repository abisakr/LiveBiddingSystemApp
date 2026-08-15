using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Live_Bidding_System_App.Migrations
{
    public partial class initial2 : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "StartingBid",
                table: "AuctionsTbl",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StartingBid",
                table: "AuctionsTbl");
        }
    }
}
