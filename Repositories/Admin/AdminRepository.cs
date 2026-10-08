using Live_Bidding_System_App.DataContext;
using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Models;
using Live_Bidding_System_App.Models.Seller;
using Live_Bidding_System_App.Repositories.Admin.DTO;
using Live_Bidding_System_App.Repositories.User.DTO;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Live_Bidding_System_App.Repositories.Admin
{
    public class AdminRepository : IAdminRepository
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly ApprovalNotification _approvalNotification;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly CreateBid _createBid;
        private readonly TokenGenerator _tokenGenerator;

        public AdminRepository(UserManager<ApplicationUser> userManager, TokenGenerator tokenGenerator, ApplicationDbContext dbContext, ApprovalNotification approvalNotification, CreateBid createBid)
        {
            _dbContext = dbContext;
            _approvalNotification = approvalNotification;
            _userManager = userManager;
            _createBid = createBid;
            _tokenGenerator = tokenGenerator;

        }
        public async Task<OperationResult<string>> AdminLogin(LoginDto loginDto)
        {
            try
            {
                var user = await _userManager.FindByEmailAsync(loginDto.Email);
                if (user == null)
                {
                    return OperationResult<string>.FailureResult("Invalid credentials.");
                }


                var isAdmin = await _userManager.IsInRoleAsync(user, "Admin");

                if (!isAdmin)
                {
                    return OperationResult<string>.FailureResult("Access denied: You do not have admin privileges.");
                }

                if (!await _userManager.CheckPasswordAsync(user, loginDto.Password))
                {
                    return OperationResult<string>.FailureResult("Invalid username or password.");
                }

                var token = await _tokenGenerator.GenerateToken(user.Id);
                return OperationResult<string>.SuccessResult("Login successful.", token);
            }
            catch (Exception ex)
            {
                return OperationResult<string>.FailureResult("Error occurred while logging in: " + ex.Message);
            }
        }



        public async Task<OperationResult<string>> ItemApproval(int itemId, AuctionItemStatus status)
        {
            try
            {
                var auctionItem = await _dbContext.AuctionItemsTbl.FindAsync(itemId);
                if (auctionItem == null)
                    return OperationResult<string>.NotFoundResult();
                auctionItem.Status = status;
                _dbContext.AuctionItemsTbl.Update(auctionItem);
                var result = await _dbContext.SaveChangesAsync();

                if (result > 0)
                {
                    //if (status == AuctionItemStatus.Approved)
                    //{
                    //    await _createBid.CreateAuctionBid(auctionItem, status);
                    //}

                    await _approvalNotification.OnAuctionItemApprovalRejection(auctionItem.Name, auctionItem.UserId, status);
                    string message = status == AuctionItemStatus.Approved ? "Auction item approved and bid created" : "Auction item rejected";
                    return OperationResult<string>.SuccessResult(message);
                }

                return OperationResult<string>.FailureResult("Failed to update auction item status.");
            }
            catch (Exception ex)
            {
                return OperationResult<string>.FailureResult($"An error occurred: {ex.Message}");
            }
        }

    
    public async Task<AuctionDashboardStatsDto> GetAuctionDashboardStats()
        {

            var stats = new AuctionDashboardStatsDto
            {
                TotalPending = await _dbContext.AuctionItemsTbl
                    .CountAsync(a => a.Status == AuctionItemStatus.Pending),

                TotalApproved = await _dbContext.AuctionItemsTbl
                    .CountAsync(a => a.Status == AuctionItemStatus.Approved),

                TotalRejected = await _dbContext.AuctionItemsTbl
                    .CountAsync(a => a.Status == AuctionItemStatus.Rejected),

                TotalRunning = await _dbContext.AuctionsTbl
                    .CountAsync(a => !a.IsClosed)
            };

            return stats;
        }
    } }
