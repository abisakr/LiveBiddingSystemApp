namespace Live_Bidding_System_App.Repositories.Seller.DTO
{
    public class CreateAuctionDto
    {
        public int? Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsClosed { get; set; }
        public int AuctionItemId { get; set; }
        public decimal StartingBid { get; set; }
    }
}