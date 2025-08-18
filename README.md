# 📦 LiveBiddingSystemApp

A **real-time live bidding system API** built with **ASP.NET Core Web API**.
This project provides APIs for **buyers, sellers, admins, and users**, enabling auction-style product bidding with authentication, chat functionality, and role-based access.

---

## 🚀 Features

### 👤 User

* Register new accounts with email/password.
* Login with JWT authentication.
* Google OAuth login.
* Token-based authentication.

### 🛒 Buyer

* Place bids on auctions.
* View **all auctions**.
* View **my bids** (by userId).
* View auctions by **category** or **user**.

### 🏷️ Seller

* Create item categories.
* Create auction items with details (with approval required).
* Edit and delete auction items.
* View all auction items.
* Fetch auction item by ID.

### 🛠️ Admin

* Approve or reject auction items.
* Manage overall system integrity.

### 💬 Chat

* Create chat rooms for auctions.
* Retrieve chats by room ID (supports real-time communication via SignalR in future enhancement).

---

## ⚙️ Tech Stack

* **Backend:** ASP.NET Core Web API (.NET 6+)
* **Authentication:** JWT, Google OAuth
* **Database:** Entity Framework Core (SQL Server)
* **Identity:** ASP.NET Core Identity
* **Communication:** SignalR (planned for real-time bidding & chat)
* **Design Pattern:** Repository Pattern
* **Frontend:** (Not included – API only)

---

## 🔑 API Endpoints

### User

* `POST /api/UserAccount/login` → User login (JWT token).
* `POST /api/UserAccount/register` → Register new user.
* `POST /api/UserAccount/google` → Login with Google.

### Admin

* `POST /api/AdminAccount/itemApproval/{itemId}` → Approve/Reject item.

### Buyer

* `POST /api/Buyer/placeBid/{auctionId}` → Place a bid.
* `POST /api/Buyer/GetMyBidsByUserId/{userId}` → Get my bids.
* `GET /api/Buyer/getAllAuctions` → Fetch all auctions.
* `GET /api/Buyer/getAuctionsByUserId/{userId}` → Fetch user’s auctions.
* `GET /api/Buyer/getAuctionsByCategory/{category}` → Fetch auctions by category.

### Seller

* `POST /api/SellerAuction/createItemCategory` → Create item category.
* `POST /api/SellerAuction/createAuctionItem?categoryId=1` → Create auction item.
* `PUT /api/SellerAuction/editAuctionItem/{itemId}` → Edit auction item.
* `DELETE /api/SellerAuction/deleteAuctionItem/{itemId}` → Delete auction item.
* `GET /api/SellerAuction/getAllAuctionItems` → Fetch all auction items.
* `GET /api/SellerAuction/getAuctionItemById/{itemId}` → Get auction item by ID.

### Chat

* `POST /api/Chat/createChat?auctionId=1` → Create chat for an auction.
* `GET /api/Chat/getAllChatsByRoomId/{roomId}` → Get all chats in a room.

---

## 🛠️ Setup & Installation

### Prerequisites

* [.NET 6 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/6.0)
* SQL Server
* Visual Studio / VS Code

### Steps

1. Clone the repository:

   ```sh
   git clone https://github.com/abisakr/LiveBiddingSystemApp.git
   cd LiveBiddingSystemApp
   ```
2. Configure **appsettings.json** with your SQL Server connection string & JWT secret.
3. Run database migrations:

   ```sh
   dotnet ef database update
   ```
4. Start the API:

   ```sh
   dotnet run
   ```
5. The API will be available at:

   ```
   https://localhost:5001
   ```

---

## 🔒 Authentication

* **JWT Bearer Tokens** are used for securing APIs.
* Register/Login to get a token and use it in `Authorization: Bearer <token>` header.
* Google OAuth available via `/api/UserAccount/google`.

---

## 📌 Future Enhancements

* Seller & Buyer dashboards (frontend).
* Payment integration (Stripe/PayPal/eSewa).
* Admin panel UI.

---

## 👨‍💻 Authors

* Developed by **Abiskar Gyawali**
* Contributions welcome!

---

Would you like me to also add **sample request/response JSON payloads** for each endpoint so your README doubles as API documentation (like Swagger-style)?
