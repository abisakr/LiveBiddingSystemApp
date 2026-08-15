using Live_Bidding_System_App.DataContext;
using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Hubs;
using Live_Bidding_System_App.Models.Chats;
using Live_Bidding_System_App.Repositories.Chat.DTO;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System;

namespace Live_Bidding_System_App.Repositories.Chat
{
    public class ChattingRepository : IChattingRepository
    {
        private readonly IHubContext<ChatHub> _chatHub;
        private readonly ApplicationDbContext _dbContext;

        public ChattingRepository(IHubContext<ChatHub> chatHub, ApplicationDbContext dbContext)
        {
            _chatHub = chatHub;
            _dbContext = dbContext;
        }

        public async Task<ResponseModel<string>> CreateChat(
    CreatechatDto createChatDto,
    int auctionId,
    string userId)
        {
            try
            {
                // 1. Check whether user has placed a bid
                //    on this auction
                var hasBid = await _dbContext.BidsTbl
                    .AnyAsync(b =>
                        b.AuctionId == auctionId &&
                        b.UserId == userId);

                if (!hasBid)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "You must place a bid before joining the auction chat."
                    };
                }

                // 2. Find chat room for this auction
                var chatRoom = await _dbContext.ChatRoomsTbl
                    .FirstOrDefaultAsync(
                        cr => cr.AuctionId == auctionId
                    );

                if (chatRoom == null)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Chat room not found for this auction."
                    };
                }

                if (createChatDto == null ||
                    string.IsNullOrWhiteSpace(createChatDto.Content))
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Message cannot be empty."
                    };
                }

                var chatMessage = new ChatMessage
                {
                    Content = createChatDto.Content.Trim(),
                    ChatRoomId = chatRoom.Id,
                    UserId = userId,
                    SentTime = DateTime.UtcNow
                };

                await _dbContext.ChatMessagesTbl.AddAsync(chatMessage);

                var result = await _dbContext.SaveChangesAsync();

                if (result <= 0)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Failed to send message."
                    };
                }

                await _chatHub.Clients
                    .Group(chatRoom.Id.ToString())
                    .SendAsync(
                        "ReceiveMessage",
                        new
                        {
                            Id = chatMessage.Id,
                            Content = chatMessage.Content,
                            UserId = chatMessage.UserId,
                            SentTime = chatMessage.SentTime
                        }
                    );

                return new ResponseModel<string>
                {
                    Success = true,
                    Message = "Message sent successfully."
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

        public async Task<ResponseModel<IEnumerable<ViewChatsDto>>> GetAllChatsByRoomId(int auctionId)
        {
            try
            {
                var chats = await _dbContext.ChatMessagesTbl
                    .Include(cm => cm.User)
                    .Include(cm => cm.ChatRoom)
                    .Where(cm => cm.ChatRoom.AuctionId == auctionId)
                    .OrderBy(cm => cm.SentTime)
                    .ToListAsync();

                if (!chats.Any())
                {
                    return new ResponseModel<IEnumerable<ViewChatsDto>>
                    {
                        Success = false,
                        Message = "No chats found for this auction.",
                        Data = null
                    };
                }

                var chatDtos = chats.Select(chat => new ViewChatsDto
                {
                    Content = chat.Content,
                    SentTime = chat.SentTime,
                    UserName = chat.User?.UserName ?? "Unknown User",
                    UserId = chat.UserId
                }).ToList();

                return new ResponseModel<IEnumerable<ViewChatsDto>>
                {
                    Success = true,
                    Message = "Chats retrieved successfully.",
                    Data = chatDtos
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<IEnumerable<ViewChatsDto>>
                {
                    Success = false, // FIXED: was true
                    Message = $"An error occurred: {ex.Message}",
                    Data = null
                };
            }
        }
    }
}