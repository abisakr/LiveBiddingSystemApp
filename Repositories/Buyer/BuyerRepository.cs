using Live_Bidding_System_App.DataContext;
using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Hubs;
using Live_Bidding_System_App.Models;
using Live_Bidding_System_App.Models.Buyer;
using Live_Bidding_System_App.Models.Chats;
using Live_Bidding_System_App.Repositories.Buyer.DTO;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Security.Cryptography;

namespace Live_Bidding_System_App.Repositories.Buyer
{
    public class BuyerRepository : IBuyerRepository
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly ApprovalNotification _approvalNotification;
        private readonly IHubContext<ChatHub> _chatHub;

        public BuyerRepository(ApplicationDbContext dbContext, ApprovalNotification approvalNotification, IHubContext<ChatHub> chatHub)
        {
            _dbContext = dbContext;
            _approvalNotification = approvalNotification;
            _chatHub = chatHub;
        }

        public async Task<ResponseModel<IEnumerable<ViewAuctionsDto>>> GetAllAuctions(string userId)
        {
            try
            {

                var auctionsDto = await _dbContext.AuctionsTbl
                    .Where(a => !a.IsClosed)
                    .Select(a => new ViewAuctionsDto
                    {
                        AuctionId = a.Id,
                        Title = a.Title,
                        Description = a.Description,

                        Photo = a.AuctionItem.Photo,
                        Category = a.AuctionItem.AuctionItemCategory.CategoryName,

                        StartDate = a.StartDate,
                        EndDate = a.EndDate,
                        StartingBid = a.StartingBid,

                        HighestBid = a.Bids
                            .Select(b => (decimal?)b.Amount)
                            .Max() ?? 0,

                        MyBid = a.Bids
                            .Where(b => b.UserId == userId)
                            .Select(b => (decimal?)b.Amount)
                            .Max() ?? 0,

                        TotalParticipients = a.Bids
                            .Select(b => b.UserId)
                            .Distinct()
                            .Count(),

                        IsParticipant = a.Bids
                            .Any(b => b.UserId == userId)
                    })
                    .ToListAsync();

                return new ResponseModel<IEnumerable<ViewAuctionsDto>>
                {
                    Success = true,
                    Message = "Auctions retrieved successfully",
                    Data = auctionsDto
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<IEnumerable<ViewAuctionsDto>>
                {
                    Success = false,
                    Message = $"An error occurred: {ex.Message}",
                    Data = null
                };
            }
        }

        public async Task<ResponseModel<IEnumerable<ViewAuctionsDto>>> GetAuctionsByUserId(string userId)
        {
            try
            {
                var auctionsDto = await _dbContext.BidsTbl
      .Where(b => b.UserId == userId)
      .Select(b => b.Auction)
      .Distinct()
      .Select(a => new ViewAuctionsDto
      {
          AuctionId = a.Id,
          Title = a.Title,
          Description = a.Description,

          Photo = a.AuctionItem.Photo,
          Category = a.AuctionItem.AuctionItemCategory.CategoryName,

          StartDate = a.StartDate,
          EndDate = a.EndDate,
          StartingBid = a.StartingBid,

          HighestBid = a.Bids
                            .Select(b => (decimal?)b.Amount)
                            .Max() ?? 0,

          MyBid = a.Bids
                            .Where(b => b.UserId == userId)
                            .Select(b => (decimal?)b.Amount)
                            .Max() ?? 0,

          TotalParticipients = a.Bids
                            .Select(b => b.UserId)
                            .Distinct()
                            .Count(),

          IsParticipant = a.Bids
                            .Any(b => b.UserId == userId)
      })
      .ToListAsync();
                return new ResponseModel<IEnumerable<ViewAuctionsDto>> { Success = true, Message = "Auctions retrieved successfully", Data = auctionsDto };
            }
            catch (Exception ex)
            {
                return new ResponseModel<IEnumerable<ViewAuctionsDto>> { Success = false, Message = $"An error occurred: {ex.Message}", Data = null };
            }
        }

        public async Task<ResponseModel<IEnumerable<ViewAuctionsDto>>> GetAuctionsByCategory(string category)
        {
            try
            {
                var auctions = _dbContext.AuctionsTbl.Include(i => i.AuctionItem).ThenInclude(i => i.AuctionItemCategory).Where(i => i.IsClosed == false && i.AuctionItem.AuctionItemCategory.CategoryName == category);
                var auctionsDto = await auctions.Select(auctions => new ViewAuctionsDto
                {
                    Title = auctions.Title,
                    Description = auctions.Description,
                    Photo = (auctions.AuctionItem.Photo),
                    Category = auctions.AuctionItem.AuctionItemCategory.CategoryName,
                    StartDate = auctions.StartDate,
                    EndDate = auctions.EndDate
                }).ToListAsync();
                return new ResponseModel<IEnumerable<ViewAuctionsDto>> { Success = true, Message = "Auctions retrieved successfully", Data = auctionsDto };
            }
            catch (Exception ex)
            {
                return new ResponseModel<IEnumerable<ViewAuctionsDto>> { Success = false, Message = $"An error occurred: {ex.Message}", Data = null };
            }
        }

        public async Task<ResponseModel<string>> PlaceBid(
     decimal amount,
     int auctionId,
     string userId)
        {
            try
            {
                var auction = await _dbContext.AuctionsTbl
                    .FindAsync(auctionId);

                if (auction == null)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Auction not found"
                    };
                }

                if (auction.IsClosed)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Auction is closed"
                    };
                }

                var highestBid = await _dbContext.BidsTbl
                    .Where(b => b.AuctionId == auctionId)
                    .OrderByDescending(b => b.Amount)
                    .FirstOrDefaultAsync();

                if (highestBid != null && amount <= highestBid.Amount)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Bid amount must be greater than the current highest bid."
                    };
                }

                var bidResult = await UpdateOrAddBid(
                    amount,
                    auctionId,
                    userId
                );

                if (!bidResult.Success)
                {
                    return bidResult;
                }
                var bidUpdate = await _dbContext.BidsTbl
     .Where(q => q.AuctionId == auctionId)
     .Select(q => (decimal?)q.Amount)
     .MaxAsync() ?? 0;

                var participantCount = await _dbContext.BidsTbl
    .Where(b => b.AuctionId == auctionId)
    .Select(b => b.UserId)
    .Distinct()
    .CountAsync();

                await _chatHub.Clients.All.SendAsync(
    "BidUpdate",
    new
    {
        auctionId = auctionId,
       highestBid = bidUpdate,
        participantCount = participantCount
    }
);
                return new ResponseModel<string>
                {
                    Success = true,
                    Message = "Bid placed or updated successfully"
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<string>
                {
                    Success = false,
                    Message = $"An error occurred: {ex.Message}"
                };
            }
        }
      

        private async Task<ResponseModel<string>> UpdateOrAddBid(decimal amount, int auctionId, string userId)
        {
            try
            {
                var existingBid = await _dbContext.BidsTbl
                .FirstOrDefaultAsync(b => b.AuctionId == auctionId && b.UserId == userId);
            if (existingBid != null)
            {
                existingBid.Amount = amount;
                existingBid.BidTime = DateTime.UtcNow;
                _dbContext.BidsTbl.Update(existingBid);

                }
                else
            {
                var bid = new Bid
                {
                    Amount = amount,
                    AuctionId = auctionId,
                    BidTime = DateTime.UtcNow,
                    UserId = userId
                };

                await _dbContext.BidsTbl.AddAsync(bid);
            }
                await _dbContext.SaveChangesAsync();

           
                return new ResponseModel<string> { Success = true, Message = "Bid processed successfully" };
            }
            catch (DbUpdateConcurrencyException ex)
            {
                return new ResponseModel<string> { Success = false, Message = $"A concurrency error occurred: {ex.Message}" };
            }
        }
        public async Task<ResponseModel<IEnumerable<ViewBidsDto>>> GetMyBidsByUserId(string userId)
        {
            try
            {
                var auctions = _dbContext.BidsTbl.Include(i => i.Auction).ThenInclude(i => i.AuctionItem.AuctionItemCategory).Where(i => i.UserId == userId);
                var auctionsDto = await auctions.Select(auctions => new ViewBidsDto
                {
                    Title = auctions.Auction.Title,
                    Description = auctions.Auction.Description,
                    Photo = auctions.Auction.AuctionItem.Photo,
                    Category = auctions.Auction.AuctionItem.AuctionItemCategory.CategoryName,
                    Amount = (double)auctions.Amount,
                    StartDate = auctions.Auction.StartDate,
                    EndDate = auctions.Auction.EndDate
                }).ToListAsync();
                return new ResponseModel<IEnumerable<ViewBidsDto>> { Success = true, Message = "Bids retrieved successfully", Data = auctionsDto };
            }
            catch (Exception ex)
            {
                return new ResponseModel<IEnumerable<ViewBidsDto>> { Success = false, Message = $"An error occurred: {ex.Message}", Data = null };
            }
        }
    }
}