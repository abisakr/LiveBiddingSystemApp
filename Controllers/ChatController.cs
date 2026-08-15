using Live_Bidding_System_App.Repositories.Chat;
using Live_Bidding_System_App.Repositories.Chat.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Live_Bidding_System_App.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ChatController : ControllerBase
    {
        private readonly IChattingRepository _chattingRepository;

        public ChatController(IChattingRepository chattingRepository)
        {
            _chattingRepository = chattingRepository;
        }

        [Authorize(AuthenticationSchemes = "Bearer")]
        [HttpPost("createChat")]
        public async Task<IActionResult> CreateChat(CreatechatDto createchatDto, int auctionId)
        {
            try
            {
                string userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var result = await _chattingRepository.CreateChat(createchatDto, auctionId, userId);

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

        [HttpGet("getAllChatsByRoomId")]
        public async Task<IActionResult> GetAllChatsByRoomId([FromQuery]int auctionId)
        {
            try
            {
                var result = await _chattingRepository.GetAllChatsByRoomId(auctionId);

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
