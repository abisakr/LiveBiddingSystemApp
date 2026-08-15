using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Repositories.Buyer.DTO;

namespace Live_Bidding_System_App.Repositories.Buyer
{
    public interface IBuyerRepository
    {
        public Task<ResponseModel<string>> PlaceBid(decimal amount, int auctionId, string userId);

        public Task<ResponseModel<IEnumerable<ViewBidsDto>>> GetMyBidsByUserId(string userId);

        public Task<ResponseModel<IEnumerable<ViewAuctionsDto>>> GetAllAuctions(string userId);

        public Task<ResponseModel<IEnumerable<ViewAuctionsDto>>> GetAuctionsByUserId(string userId);

        public Task<ResponseModel<IEnumerable<ViewAuctionsDto>>> GetAuctionsByCategory(string category);

        //public Task<ResponseModel<string>> DeleteAuctionItem(int itemId);
        //public Task<ResponseModel<ViewAuctionItemDto>> GetAuctionItemById(int itemId);
    }
}