using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Models.Seller;
using Live_Bidding_System_App.Repositories.Admin.DTO;
using Live_Bidding_System_App.Repositories.User.DTO;

namespace Live_Bidding_System_App.Repositories.Admin
{
    public interface IAdminRepository
    {
        Task<OperationResult<string>> ItemApproval(int itemId, AuctionItemStatus status);

        Task<OperationResult<string>> AdminLogin(LoginDto loginDto);

        Task<AuctionDashboardStatsDto> GetAuctionDashboardStats();
    }
}