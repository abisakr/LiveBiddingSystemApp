using Live_Bidding_System_App.Repositories.Buyer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Live_Bidding_System_App.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BuyerController : ControllerBase
    {
        private readonly IBuyerRepository _buyerRepository;

        public BuyerController(IBuyerRepository buyerRepository)
        {
            _buyerRepository = buyerRepository;
        }

         [Authorize(AuthenticationSchemes = "Bearer")]
        [HttpPost("placeBid/{auctionId}")]
        public async Task<IActionResult> PlaceBid(decimal amount, int auctionId)
        {
            try
            {
                string userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var result = await _buyerRepository.PlaceBid(amount, auctionId, userId);

                if (result.IsSuccess)
                {
                    return Ok(result.Message); // Success case
                }

                return BadRequest(result.Message); // Failure case
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [Authorize(AuthenticationSchemes = "Bearer")]
        [HttpPost("GetMyBidsByUserId/{userId}")]
        public async Task<IActionResult> GetMyBidsByUserId()
        {
            try
            {
                string userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var result = await _buyerRepository.GetMyBidsByUserId(userId);

                if (result.IsSuccess)
                {
                    return Ok(new { result.Message, result.Data });
                }

                return BadRequest(result.Message); 
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [HttpGet("getAllAuctions")]
        public async Task<IActionResult> GetAllAuctions()
        {
            try
            {
                var result = await _buyerRepository.GetAllAuctions();

                if (result.IsSuccess)
                {
                    return Ok(new { result.Message, result.Data });
                }

                return BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

      

        [Authorize(AuthenticationSchemes = "Bearer")]
        [HttpGet("myAuctionBids")]
        public async Task<IActionResult> GetAuctionsByUserId()
        {
            try
            {
                string userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var result = await _buyerRepository.GetAuctionsByUserId(userId);
                if (result.IsSuccess)
                {
                    return Ok(new { result.Message, result.Data }); // Success case
                }
                return BadRequest(result.Message);
            }

            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }
        [HttpGet("getAuctionsByCategory/{category}")]
        public async Task<IActionResult> GetAuctionsByCategory(string category)
        {
            try
            {
                var result = await _buyerRepository.GetAuctionsByCategory(category);
                if (result.IsSuccess)
                {
                    return Ok(new { result.Message, result.Data });
                }
                return BadRequest(result.Message);
            }

            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }
    }

}

