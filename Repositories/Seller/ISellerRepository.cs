using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Models.Seller;
using Live_Bidding_System_App.Repositories.Buyer.DTO;
using Live_Bidding_System_App.Repositories.Seller.DTO;

namespace Live_Bidding_System_App.Repositories.Seller
{
    public interface ISellerRepository
    {
        public Task<ResponseModel<string>> CreateItemCategory(CreateItemCategoryDto createItemCategoryDto);

        public Task<ResponseModel<string>> CreateUpdateAuctionItem(CreateAuctionItemDto createAuctionItemDto, string userId, int categoryId);

        public Task<ResponseModel<string>> DeleteAuctionItem(int itemId);

        public Task<ResponseModel<IEnumerable<ViewAuctionItemDto>>> GetAllAuctionItems(AuctionItemStatus? status);

        public Task<ResponseModel<ViewAuctionItemDto>> GetAuctionItemById(int itemId);

        public Task<ResponseModel<List<ViewAuctionItemDto>>> GetMyAuctionItems(string userId);
        public Task<ResponseModel<List<ItemCategoryDto>>> GetAllItemCategories();

    }
}