using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Models.Seller;
using Live_Bidding_System_App.Repositories.Buyer.DTO;
using Live_Bidding_System_App.Repositories.Seller.DTO;
using static Live_Bidding_System_App.Repositories.Seller.SellerRepository;

namespace Live_Bidding_System_App.Repositories.Seller
{
    public interface ISellerRepository
    {
        public Task<ResponseModel<string>> CreateItemCategory(DTO.CreateItemCategoryDto createItemCategoryDto);
        public Task<ResponseModel<string>> DeleteItemCategory(int id);
        public Task<ResponseModel<string>> CreateUpdateAuctionItem(CreateAuctionItemDto createAuctionItemDto, string userId, int categoryId);

        public Task<ResponseModel<string>> DeleteAuctionItem(int itemId);

        public Task<ResponseModel<IEnumerable<ViewAuctionItemDto>>> GetAllAuctionItems(AuctionItemStatus? status);

        public Task<ResponseModel<ViewAuctionItemDto>> GetAuctionItemById(int itemId);

        public Task<ResponseModel<List<ViewAuctionItemDto>>> GetMyAuctionItems(string userId);

        public Task<ResponseModel<List<ItemCategoryDto>>> GetAllItemCategories();

        Task<ResponseModel<string>> CreateUpdateAuction(
    CreateAuctionDto createAuctionDto,
    string userId);

        Task<ResponseModel<string>> DeleteAuction(
            int id,
            string userId);

        Task<ResponseModel<List<AuctionListDto>>> GetAllAuctionsByUserId(
            string userId);

        Task<ResponseModel<ViewAuctionDto>> GetAuctionById(
            int auctionId,
            string userId);
    }
}