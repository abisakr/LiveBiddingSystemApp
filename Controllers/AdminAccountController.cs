using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Models;
using Live_Bidding_System_App.Models.Seller;
using Live_Bidding_System_App.Repositories.Admin;
using Live_Bidding_System_App.Repositories.User.DTO;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Live_Bidding_System_App.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminAccountController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IAdminRepository _adminRepository;

        public AdminAccountController(IAdminRepository adminRepository, UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
            _adminRepository = adminRepository;
        }

        [HttpPost("adminLogin")]
        public async Task<IActionResult> AdminLogin(LoginDto loginDto)
        {
            if (loginDto == null)
                return BadRequest("Please enter the data.");

            var result = await _adminRepository.AdminLogin(loginDto);
            return result.IsSuccess
                ? Ok(new { Token = result.Data })
                : BadRequest(result.Message);
        }

        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Buyer,Seller")]
        [HttpGet("profile")]
        public async Task<OperationResult<object>> Profile()
        {
            string userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
            {
                return OperationResult<object>.FailureResult("User not found");
            }

            var profileData = new
            {
                userId = user.Id,
                name = user.FullName,
                email = user.Email,
                address = user.Address,
                phoneNumber = user.PhoneNumber
            };

            return OperationResult<object>.SuccessResult("Profile retrieved successfully", profileData);
        }

        [Authorize(AuthenticationSchemes = "Bearer")]
        [HttpPost("itemApproval/{itemId}")]
        public async Task<IActionResult> ItemApproval(int itemId, AuctionItemStatus status)
        {
            try
            {
                var result = await _adminRepository.ItemApproval(itemId, status);

                if (result.IsSuccess)
                {
                    return Ok(result.Message); 
                }

                return BadRequest(result.Message); 
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            try
            {
                var buyers = await _userManager.GetUsersInRoleAsync("Buyer");
                var sellers = await _userManager.GetUsersInRoleAsync("Seller");

                int totalBuyers = buyers.Count;
                int totalSellers = sellers.Count;

                var auctionStats = await _adminRepository.GetAuctionDashboardStats();

                var dashboardData = new
                {
                    TotalBuyers = totalBuyers,
                    TotalSellers = totalSellers,
                    TotalPendingItems = auctionStats.TotalPending,
                    TotalApprovedItems = auctionStats.TotalApproved,
                    TotalRejectedItems = auctionStats.TotalRejected,
                    TotalRunningAuctions = auctionStats.TotalRunning
                };

                return Ok(OperationResult<object>.SuccessResult("Dashboard stats retrieved successfully", dashboardData));
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while fetching dashboard stats: {ex.Message}");
            }
        
        }
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            try
            {
                var buyers = await _userManager.GetUsersInRoleAsync("Buyer");
                var sellers = await _userManager.GetUsersInRoleAsync("Seller");

                var allUsers = buyers.Select(u => new
                {
                    UserId = u.Id,
                    Name = u.FullName,
                    Email = u.Email,
                    PhoneNumber = u.PhoneNumber,
                    Address = u.Address,
                    Role = "Buyer"
                })
                .Concat(sellers.Select(u => new
                {
                    UserId = u.Id,
                    Name = u.FullName,
                    Email = u.Email,
                    PhoneNumber = u.PhoneNumber,
                    Address = u.Address,
                    Role = "Seller"
                }))
                .ToList();

                return Ok(OperationResult<object>.SuccessResult("Users retrieved successfully", allUsers));
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred: {ex.Message}");
            }
        }
    }
}
