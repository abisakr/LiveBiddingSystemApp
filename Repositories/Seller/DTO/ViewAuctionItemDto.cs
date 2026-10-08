namespace Live_Bidding_System_App.Repositories.Seller.DTO
{
    public class ViewAuctionItemDto
    {
        public int AuctionId { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public string Status { get; set; }
        public string Photo { get; set; }
        public string CategoryName { get; set; }
        public int AuctionItemCategoryId { get; set; }
    }
}