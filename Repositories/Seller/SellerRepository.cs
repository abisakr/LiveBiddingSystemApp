using HamroShoppingApp.Helper;
using Live_Bidding_System_App.DataContext;
using Live_Bidding_System_App.Helper;
using Live_Bidding_System_App.Models.Chats;
using Live_Bidding_System_App.Models.Seller;
using Live_Bidding_System_App.Repositories.Admin.DTO;
using Live_Bidding_System_App.Repositories.Buyer.DTO;
using Live_Bidding_System_App.Repositories.Seller.DTO;
using Microsoft.EntityFrameworkCore;

namespace Live_Bidding_System_App.Repositories.Seller
{
    public class SellerRepository : ISellerRepository
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly ApprovalNotification _approvalNotification;
        private readonly UploadImageHelper _uploadImageHelper;

        public SellerRepository(ApplicationDbContext dbContext, ApprovalNotification approvalNotification, UploadImageHelper uploadImageHelper)
        {
            _dbContext = dbContext;
            _approvalNotification = approvalNotification;
            _uploadImageHelper = uploadImageHelper;
        }

        public async Task<ResponseModel<string>> CreateItemCategory(CreateItemCategoryDto createItemCategoryDto)
        {
            try
            {
                var exists = await _dbContext.AuctionItemCategoryTbl
               .AnyAsync(x => x.CategoryName != null &&
                   x.CategoryName.ToLower() == createItemCategoryDto.CategoryName.ToLower());
                if (exists)
                {
                    return new ResponseModel<string> { Success = false, Message = "Category already exists" };
                }

                var auctionItemCategory = new AuctionItemCategory
                {
                    CategoryName = createItemCategoryDto.CategoryName
                };

                await _dbContext.AuctionItemCategoryTbl.AddAsync(auctionItemCategory);
                var result = await _dbContext.SaveChangesAsync();

                if (result > 0)
                {
                    return new ResponseModel<string> { Success = true, Message = "Successfully Created Item Category" };
                }
                return new ResponseModel<string> { Success = false, Message = "Failed to save auction item category" };
            }
            catch (Exception ex)
            {
                return new ResponseModel<string> { Success = false, Message = $"An error occurred: {ex.Message}" };
            }
        }

        public async Task<ResponseModel<string>> DeleteItemCategory(int id)
        {
            try
            {
                var auctionItemCategory = await _dbContext.AuctionItemCategoryTbl
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (auctionItemCategory == null)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Auction Item Category not found"
                    };
                }

                _dbContext.AuctionItemCategoryTbl.Remove(auctionItemCategory);

                var result = await _dbContext.SaveChangesAsync();

                if (result > 0)
                {
                    return new ResponseModel<string>
                    {
                        Success = true,
                        Message = "Auction Item Category Successfully Deleted"
                    };
                }

                return new ResponseModel<string>
                {
                    Success = false,
                    Message = "Failed to delete auction item category"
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

        public async Task<ResponseModel<List<ItemCategoryDto>>> GetAllItemCategories()
        {
            try
            {
                var categories = await _dbContext.AuctionItemCategoryTbl
                    .Select(x => new ItemCategoryDto
                    {
                        Id = x.Id,
                        CategoryName = x.CategoryName
                    })
                    .ToListAsync();

                if (!categories.Any())
                {
                    return new ResponseModel<List<ItemCategoryDto>>
                    {
                        Success = false,
                        Message = "No item categories found",
                        Data = new List<ItemCategoryDto>()
                    };
                }

                return new ResponseModel<List<ItemCategoryDto>>
                {
                    Success = true,
                    Message = "Item categories retrieved successfully",
                    Data = categories
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<List<ItemCategoryDto>>
                {
                    Success = false,
                    Message = $"An error occurred: {ex.Message}",
                    Data = new List<ItemCategoryDto>()
                };
            }
        }

        public async Task<ResponseModel<string>> CreateUpdateAuctionItem(CreateAuctionItemDto createAuctionItemDto, string userId, int categoryId)
        {
            try
            {
                if (createAuctionItemDto.Id == 0)
                {
                    if (createAuctionItemDto.Photo == null)
                    {
                        return new ResponseModel<string> { Success = false, Message = "Please Upload Photo" };
                    }

                    var photopath = await _uploadImageHelper.UploadImageAsync(createAuctionItemDto.Photo, "auction");

                    var auctionItems = new AuctionItem
                    {
                        Name = createAuctionItemDto.Name,
                        Description = createAuctionItemDto.Description,
                        Photo = photopath,
                        UserId = userId,
                        AuctionItemCategoryId = categoryId
                    };

                    await _dbContext.AuctionItemsTbl.AddAsync(auctionItems);
                    var results = await _dbContext.SaveChangesAsync();

                    if (results > 0)
                    {
                        await _approvalNotification.OnAuctionItemCreated(auctionItems.Name);
                        return new ResponseModel<string>
                        {
                            Success = true,
                            Message = "Auction Item Successfully saved"
                        };
                    }
                    return new ResponseModel<string> { Success = false, Message = "Failed to save auction item" };
                }
                var auctionItem = await _dbContext.AuctionItemsTbl.FindAsync(createAuctionItemDto.Id);
                if (auctionItem == null)
                    return new ResponseModel<string>
                    {
                        Success = true,
                        Message = "Auction Item Not Found"
                    };
                if (auctionItem.Status == AuctionItemStatus.Approved || auctionItem.Status == AuctionItemStatus.Rejected)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = $"Cant edit {auctionItem.Status} auction item"
                    };
                }

                auctionItem.Name = createAuctionItemDto.Name;
                auctionItem.Description = createAuctionItemDto.Description;

                if (createAuctionItemDto.Photo != null)
                {
                    var replacedPhotoPath = await _uploadImageHelper.ReplaceImageAsync("auction", auctionItem.Photo, createAuctionItemDto.Photo);
                    auctionItem.Photo = replacedPhotoPath;
                }

                _dbContext.AuctionItemsTbl.Update(auctionItem);
                var result = await _dbContext.SaveChangesAsync();

                return
                    new ResponseModel<string> { Success = true, Message = "Auction item edited successfully" };
            }
            catch (Exception ex)
            {
                return new ResponseModel<string> { Success = false, Message = $"{ex.Message}" };
            }
        }

        public async Task<ResponseModel<string>> DeleteAuctionItem(int itemId)
        {
            try
            {
                var auctionItem = await _dbContext.AuctionItemsTbl.FindAsync(itemId);
                if (auctionItem == null)
                    return new ResponseModel<string> { Success = false, Message = "Auction item not found" };

                _dbContext.AuctionItemsTbl.Remove(auctionItem);
                var result = await _dbContext.SaveChangesAsync();

                return result > 0
                    ? new ResponseModel<string> { Success = true, Message = "Auction item deleted successfully" }
                    : new ResponseModel<string> { Success = false, Message = "Failed to delete auction item" };
            }
            catch (Exception ex)
            {
                return new ResponseModel<string> { Success = false, Message = $"An error occurred: {ex.Message}" };
            }
        }

        public async Task<ResponseModel<ViewAuctionItemDto>> GetAuctionItemById(int itemId)
        {
            try
            {
                var auctionItem = await _dbContext.AuctionItemsTbl.FindAsync(itemId);
                if (auctionItem == null)
                    return new ResponseModel<ViewAuctionItemDto> { Success = false, Message = "Auction item not found" };

                var auctionItemDto = new ViewAuctionItemDto
                {
                    Name = auctionItem.Name,
                    Description = auctionItem.Description,
                    Photo = auctionItem.Photo,
                    Status = auctionItem.Status.ToString(),
                    AuctionItemCategoryId = auctionItem.AuctionItemCategoryId
                };

                return new ResponseModel<ViewAuctionItemDto>
                {
                    Success = true,
                    Message = "Auction item retrieved successfully",
                    Data = auctionItemDto
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<ViewAuctionItemDto> { Success = false, Message = $"An error occurred: {ex.Message}" };
            }
        }

        public async Task<ResponseModel<List<ViewAuctionItemDto>>> GetMyAuctionItems(string userId)
        {
            try
            {
                var auctionItems = await _dbContext.AuctionItemsTbl
                    .Where(a => a.UserId == userId)
                    .ToListAsync();

                if (!auctionItems.Any())
                {
                    return new ResponseModel<List<ViewAuctionItemDto>>
                    {
                        Success = false,
                        Message = "No auction items found for this user"
                    };
                }

                var auctionItemDto = auctionItems.Select(item => new ViewAuctionItemDto
                {
                    AuctionId = item.Id,
                    Name = item.Name,
                    Description = item.Description,
                    Photo = item.Photo != null
                        ? item.Photo
                        : null,
                    Status = item.Status.ToString(),
                    AuctionItemCategoryId = item.AuctionItemCategoryId
                }).ToList();

                return new ResponseModel<List<ViewAuctionItemDto>>
                {
                    Success = true,
                    Message = "Auction items retrieved successfully",
                    Data = auctionItemDto
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<List<ViewAuctionItemDto>>
                {
                    Success = false,
                    Message = $"An error occurred: {ex.Message}"
                };
            }
        }

        public async Task<ResponseModel<IEnumerable<ViewAuctionItemDto>>> GetAllAuctionItems(AuctionItemStatus? status)
        {
            try
            {
                var auctionItemsQuery = _dbContext.AuctionItemsTbl.AsQueryable();

                if (status.HasValue)
                {
                    auctionItemsQuery = auctionItemsQuery.Where(a => a.Status == status.Value);
                }

                var auctionItems = await auctionItemsQuery.ToListAsync();

                if (auctionItems == null || !auctionItems.Any())
                {
                    return new ResponseModel<IEnumerable<ViewAuctionItemDto>>
                    {
                        Success = false,
                        Message = "No auction items found"
                    };
                }

                var auctionItemDtos = auctionItems.Select(auctionItem => new ViewAuctionItemDto
                {
                    Name = auctionItem.Name,
                    Description = auctionItem.Description,
                    Status = auctionItem.Status.ToString(),
                    Photo = auctionItem.Photo,
                    AuctionItemCategoryId = auctionItem.AuctionItemCategoryId
                }).ToList();

                return new ResponseModel<IEnumerable<ViewAuctionItemDto>>
                {
                    Success = true,
                    Message = "Auction items retrieved successfully",
                    Data = auctionItemDtos
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<IEnumerable<ViewAuctionItemDto>>
                {
                    Success = false,
                    Message = $"An error occurred: {ex.Message}"
                };
            }
        }

        public async Task<ResponseModel<string>> CreateUpdateAuction(
        CreateAuctionDto dto,
        string userId)
        {
            try
            {
                // CREATE AUCTION
                if (dto.Id == null || dto.Id == 0)
                {
                    var auction = new Auction
                    {
                        Title = dto.Title,
                        Description = dto.Description,

                        StartDate = dto.StartDate.ToUniversalTime(),
                        EndDate = dto.EndDate.ToUniversalTime(),

                        StartingBid = dto.StartingBid,

                        IsClosed = false,
                        AuctionItemId = dto.AuctionItemId
                    };

                    await _dbContext.AuctionsTbl.AddAsync(auction);

                    // First save auction so that auction.Id is generated
                    var result = await _dbContext.SaveChangesAsync();

                    if (result <= 0)
                    {
                        return new ResponseModel<string>
                        {
                            Success = false,
                            Message = "Failed to create auction"
                        };
                    }

                    // Create chat room for this auction
                    var chatRoom = new ChatRoom
                    {
                        AuctionId = auction.Id
                    };

                    await _dbContext.ChatRoomsTbl.AddAsync(chatRoom);

                    var chatResult = await _dbContext.SaveChangesAsync();

                    if (chatResult <= 0)
                    {
                        return new ResponseModel<string>
                        {
                            Success = false,
                            Message = "Auction created, but failed to create chat room"
                        };
                    }

                    return new ResponseModel<string>
                    {
                        Success = true,
                        Message = "Auction and chat room created successfully"
                    };
                }

                // UPDATE AUCTION
                var existingAuction = await _dbContext.AuctionsTbl
                    .Include(x => x.AuctionItem)
                    .FirstOrDefaultAsync(x => x.Id == dto.Id);

                if (existingAuction == null)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Auction not found"
                    };
                }

                if (existingAuction.AuctionItem.UserId != userId)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "You are not authorized to edit this auction"
                    };
                }

                existingAuction.Title = dto.Title;
                existingAuction.Description = dto.Description;

                existingAuction.StartDate =
                    dto.StartDate.ToUniversalTime();

                existingAuction.EndDate =
                    dto.EndDate.ToUniversalTime();

                existingAuction.StartingBid = dto.StartingBid;

                existingAuction.IsClosed = dto.IsClosed;
                existingAuction.AuctionItemId = dto.AuctionItemId;

                _dbContext.AuctionsTbl.Update(existingAuction);

                var updateResult = await _dbContext.SaveChangesAsync();

                return new ResponseModel<string>
                {
                    Success = updateResult > 0,
                    Message = updateResult > 0
                        ? "Auction updated successfully"
                        : "Failed to update auction"
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<string>
                {
                    Success = false,
                    Message = ex.Message
                };
            }
        }
        public async Task<ResponseModel<string>> DeleteAuction(
    int id,
    string userId)
        {
            try
            {
                var auction = await _dbContext.AuctionsTbl
                    .Include(x => x.AuctionItem)
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (auction == null)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Auction not found"
                    };
                }

                if (auction.AuctionItem.UserId != userId)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "You are not authorized to delete this auction"
                    };
                }

                if (auction.IsClosed)
                {
                    return new ResponseModel<string>
                    {
                        Success = false,
                        Message = "Closed auction cannot be deleted"
                    };
                }

                _dbContext.AuctionsTbl.Remove(auction);

                var result = await _dbContext.SaveChangesAsync();

                if (result > 0)
                {
                    return new ResponseModel<string>
                    {
                        Success = true,
                        Message = "Auction deleted successfully"
                    };
                }

                return new ResponseModel<string>
                {
                    Success = false,
                    Message = "Failed to delete auction"
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<string>
                {
                    Success = false,
                    Message = ex.Message
                };
            }
        }

        public async Task<ResponseModel<List<AuctionListDto>>> GetAllAuctionsByUserId(
        string userId)
        {
            try
            {
                var auctions = await _dbContext.AuctionsTbl
                    .Where(x => x.AuctionItem.UserId == userId)
                    .Select(x => new AuctionListDto
                    {
                        Id = x.Id,
                        Title = x.Title,
                        Description = x.Description,
                        StartDate = x.StartDate,
                        EndDate = x.EndDate,
                        IsClosed = x.IsClosed,
                        AuctionItemId = x.AuctionItemId,
                        AuctionItemName = x.AuctionItem.Name,
                        Photo=x.AuctionItem.Photo,
                        StartingBid=x.StartingBid

                    })
                    .OrderByDescending(x => x.Id)
                    .ToListAsync();

                return new ResponseModel<List<AuctionListDto>>
                {
                    Success = true,
                    Message = "Auctions retrieved successfully",
                    Data = auctions
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<List<AuctionListDto>>
                {
                    Success = false,
                    Message = ex.Message,
                    Data = new List<AuctionListDto>()
                };
            }
        }
        public class AuctionListDto
        {
            public int Id { get; set; }
            public string Title { get; set; }
            public string Description { get; set; }
            public DateTime StartDate { get; set; }
            public DateTime EndDate { get; set; }
            public bool IsClosed { get; set; }
            public int AuctionItemId { get; set; }
            public string AuctionItemName { get; set; }
            public string Photo { get; set; }
            public decimal StartingBid { get; set; }
        }
        public class ViewAuctionDto
        {
            public int Id { get; set; }

            public string Title { get; set; }

            public string Description { get; set; }

            public DateTime StartDate { get; set; }

            public DateTime EndDate { get; set; }

            public decimal StartingBid { get; set; }

            public bool IsClosed { get; set; }

            public int AuctionItemId { get; set; }

            // Highest bid information
            public decimal HighestBid { get; set; }

            public string HighestBidUsername { get; set; }

            public string HighestBidUserId { get; set; }
        }
        public async Task<ResponseModel<ViewAuctionDto>> GetAuctionById(
     int auctionId,
     string userId)
        {
            try
            {
                var auction = await _dbContext.AuctionsTbl
                    .Include(x => x.AuctionItem)
                    .Include(x => x.Bids)
                        .ThenInclude(b => b.User)
                    .FirstOrDefaultAsync(x =>
                        x.Id == auctionId &&
                        x.AuctionItem.UserId == userId);

                if (auction == null)
                {
                    return new ResponseModel<ViewAuctionDto>
                    {
                        Success = false,
                        Message = "Auction not found",
                        Data = null
                    };
                }

                // Get highest bid
                var highestBid = auction.Bids
                    .OrderByDescending(b => b.Amount)
                    .FirstOrDefault();

                var auctionDto = new ViewAuctionDto
                {
                    Id = auction.Id,

                    Title = auction.Title,

                    Description = auction.Description,

                    StartDate = auction.StartDate,

                    EndDate = auction.EndDate,

                    StartingBid = auction.StartingBid,

                    IsClosed = auction.IsClosed,

                    AuctionItemId = auction.AuctionItemId,

                    HighestBid = highestBid?.Amount ?? auction.StartingBid,

                    HighestBidUsername =
                        highestBid?.User?.UserName ?? "No bids yet",

                    HighestBidUserId =
                        highestBid?.UserId ?? null
                };

                return new ResponseModel<ViewAuctionDto>
                {
                    Success = true,
                    Message = "Auction retrieved successfully",
                    Data = auctionDto
                };
            }
            catch (Exception ex)
            {
                return new ResponseModel<ViewAuctionDto>
                {
                    Success = false,
                    Message = $"An error occurred: {ex.Message}",
                    Data = null
                };
            }
        }
    }
}