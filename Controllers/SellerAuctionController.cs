using Live_Bidding_System_App.Models.Seller;
using Live_Bidding_System_App.Repositories.Seller;
using Live_Bidding_System_App.Repositories.Seller.DTO;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Runtime.Intrinsics.X86;
using System.Security.Claims;

namespace Live_Bidding_System_App.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SellerAuctionController : ControllerBase
    {
        private readonly ISellerRepository _sellerRepository;

        public SellerAuctionController(ISellerRepository sellerRepository)
        {
            _sellerRepository = sellerRepository;
        }

        [HttpPost("createItemCategory")]
        public async Task<IActionResult> CreateItemCategory(CreateItemCategoryDto createItemCategoryDto)
        {
            try
            {
                var result = await _sellerRepository.CreateItemCategory(createItemCategoryDto);

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [HttpPost("getAllItemCategory")]
        public async Task<IActionResult> AllItemCategory(CreateItemCategoryDto createItemCategoryDto)
        {
            try
            {
                var result = await _sellerRepository.CreateItemCategory(createItemCategoryDto);

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [Authorize(AuthenticationSchemes = "Bearer")]
        [HttpPost("createAuctionItem")]
        public async Task<IActionResult> CreateAuctionItem([FromForm] CreateAuctionItemDto createAuctionItemDto, int categoryId)
        {
            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                var result = await _sellerRepository.CreateUpdateAuctionItem(createAuctionItemDto, userId, categoryId);

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [Authorize(AuthenticationSchemes = "Bearer")]
        [HttpDelete("deleteAuctionItem")]
        public async Task<IActionResult> DeleteAuctionItem([FromQuery] int itemId)
        {
            try
            {
                var result = await _sellerRepository.DeleteAuctionItem(itemId);

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [HttpGet("getAllAuctionItems")]
        public async Task<IActionResult> GetAllAuctionItems(AuctionItemStatus? status)
        {
            try
            {
                var result = await _sellerRepository.GetAllAuctionItems(status);

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }
        [HttpGet("getAllAuctionCategories")]
        public async Task<IActionResult> GetAllAuctionCategories()
        {
            try
            {
                var result = await _sellerRepository.GetAllItemCategories();

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }
        [HttpGet("getAuctionItemById/{itemId}")]
        public async Task<IActionResult> GetAuctionItemById(int itemId)
        {
            try
            {
                var result = await _sellerRepository.GetAuctionItemById(itemId);

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }

        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Seller")]
        [HttpGet("getmyAuctionItems")]
        public async Task<IActionResult> GetMyAuctionItems()
        {
            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

                var result = await _sellerRepository.GetMyAuctionItems(userId);

                if (result.Success)
                {
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while processing your request: {ex.Message}");
            }
        }
    }
}