namespace Live_Bidding_System_App.Repositories.Admin.DTO
{
    public class AuctionDashboardStatsDto
    {
        public int TotalPending { get; set; }
        public int TotalApproved { get; set; }
        public int TotalRejected { get; set; }
        public int TotalRunning { get; set; }
    }
}
