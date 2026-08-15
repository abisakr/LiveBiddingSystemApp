namespace Live_Bidding_System_App.Repositories.Buyer.DTO
{
    public class ViewAuctionsDto
    {
        public int AuctionId { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string Photo { get; set; }
        public string Category { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal StartingBid { get; set; }
        public bool IsParticipant { get; set; }
        public decimal HighestBid { get; set; }
        public decimal MyBid { get; set; }
        public int TotalParticipients { get; set; }
    }
}