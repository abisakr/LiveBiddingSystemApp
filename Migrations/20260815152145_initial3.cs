using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Live_Bidding_System_App.Migrations
{
    public partial class initial3 : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ApplicationUserChatRoom");

            migrationBuilder.AddColumn<string>(
                name: "ApplicationUserId",
                table: "ChatRoomsTbl",
                type: "text",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ChatRoomsTbl_ApplicationUserId",
                table: "ChatRoomsTbl",
                column: "ApplicationUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_ChatRoomsTbl_AspNetUsers_ApplicationUserId",
                table: "ChatRoomsTbl",
                column: "ApplicationUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ChatRoomsTbl_AspNetUsers_ApplicationUserId",
                table: "ChatRoomsTbl");

            migrationBuilder.DropIndex(
                name: "IX_ChatRoomsTbl_ApplicationUserId",
                table: "ChatRoomsTbl");

            migrationBuilder.DropColumn(
                name: "ApplicationUserId",
                table: "ChatRoomsTbl");

            migrationBuilder.CreateTable(
                name: "ApplicationUserChatRoom",
                columns: table => new
                {
                    ChatRoomsId = table.Column<int>(type: "integer", nullable: false),
                    ParticipantsId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ApplicationUserChatRoom", x => new { x.ChatRoomsId, x.ParticipantsId });
                    table.ForeignKey(
                        name: "FK_ApplicationUserChatRoom_AspNetUsers_ParticipantsId",
                        column: x => x.ParticipantsId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ApplicationUserChatRoom_ChatRoomsTbl_ChatRoomsId",
                        column: x => x.ChatRoomsId,
                        principalTable: "ChatRoomsTbl",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ApplicationUserChatRoom_ParticipantsId",
                table: "ApplicationUserChatRoom",
                column: "ParticipantsId");
        }
    }
}
