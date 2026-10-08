import { useState, useEffect } from "react";

import { useNavigate } from "react-router-dom";

import {

  Bell,

  LogOut,

  Menu,

  X,

  Loader2,

  LayoutDashboard,

  Gavel,

  PlusCircle,

  Tags,

  UserCircle,

  Package,

} from "lucide-react";



// Components

import SellerGreeting from "../components/Seller/SellerGreeting";

import SellerAuctionItems from "../components/Seller/SellerAuctionItems";

import ItemCategoryManagement from "../components/Seller/ItemCategoryManagement";

import SellerProfile from "../components/Seller/SellerProfile";

import NotificationCenter from "../components/shared/NotificationCenter";

import AuctionManagement from "../components/Seller/AuctionManagement";

import AuctionChat from "../components/Buyer/AuctionChat";



export default function SellerDashboard() {

  const navigate = useNavigate();



  const [activeTab, setActiveTab] = useState("overview");

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [unreadCount, setUnreadCount] = useState(0);



  const [auctionItems, setAuctionItems] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

const token = localStorage.getItem("token");

 useEffect(() => {

  if (!token) {

    navigate("/sellerlogin");

    return;

  }



  loadAuctionItems();

}, [navigate, token]);

  const loadAuctionItems = async () => {

    try {

      setLoading(true);



      const response = await getAllAuctionItems();



      if (response.success) {

        setAuctionItems(response.data || []);

      }

    } catch (error) {

      console.error("Failed to load auction items:", error);

    } finally {

      setLoading(false);

    }

  };



  const handleLogout = () => {

    localStorage.removeItem("user");

    localStorage.removeItem("token");



    navigate("/sellerlogin");

  };



  if (loading) {

    return (

      <div className="h-screen w-screen flex flex-col items-center justify-center bg-white">

        <Loader2

          className="animate-spin text-blue-600 mb-4"

          size={48}

        />



        <p className="text-gray-500 font-bold animate-pulse">

          Initializing Seller Portal...

        </p>

      </div>

    );

  }



  return (

    <div className="flex h-screen bg-gray-50 font-sans">



      {/* SIDEBAR */}

      <aside

        className={`${

          sidebarOpen ? "w-64" : "w-20"

        } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col z-30 shadow-sm`}

      >



        {/* LOGO */}

        <div className="p-6 border-b border-gray-100 flex items-center gap-3">



          <div className="w-10 h-10 bg-blue-600 rounded-xl flex-shrink-0 flex items-center justify-center text-white font-black shadow-lg shadow-blue-200">

            SA

          </div>



          {sidebarOpen && (

            <span className="font-black text-xl text-gray-800 tracking-tighter">

              Seller Portal

            </span>

          )}

        </div>



        {/* NAVIGATION */}

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">



          {/* OVERVIEW */}

          <button

            onClick={() => setActiveTab("overview")}

            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${

              activeTab === "overview"

                ? "bg-blue-600 text-white shadow-lg shadow-blue-100"

                : "text-gray-500 hover:bg-gray-50 hover:text-blue-600"

            }`}

          >

            <LayoutDashboard size={20} />



            {sidebarOpen && (

              <span className="font-bold text-sm">

                Overview

              </span>

            )}

          </button>



          {/* AUCTION ITEMS */}

          <button

            onClick={() => setActiveTab("items")}

            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${

              activeTab === "items"

                ? "bg-blue-600 text-white shadow-lg shadow-blue-100"

                : "text-gray-500 hover:bg-gray-50 hover:text-blue-600"

            }`}

          >

            <Gavel size={20} />



            {sidebarOpen && (

              <span className="font-bold text-sm">

                My Auctions

              </span>

            )}

          </button>



          {/* CREATE ITEM */}

          <button

            onClick={() => setActiveTab("create")}

            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${

              activeTab === "create"

                ? "bg-blue-600 text-white shadow-lg shadow-blue-100"

                : "text-gray-500 hover:bg-gray-50 hover:text-blue-600"

            }`}

          >

            <PlusCircle size={20} />



            {sidebarOpen && (

              <span className="font-bold text-sm">

                Create Auction Item

              </span>

            )}

          </button>



          {/* CATEGORIES */}

          <button

            onClick={() => setActiveTab("categories")}

            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${

              activeTab === "categories"

                ? "bg-blue-600 text-white shadow-lg shadow-blue-100"

                : "text-gray-500 hover:bg-gray-50 hover:text-blue-600"

            }`}

          >

            <Tags size={20} />



            {sidebarOpen && (

              <span className="font-bold text-sm">

                Categories

              </span>

            )}

          </button>



          {/* NOTIFICATIONS */}

          <button

            onClick={() => setActiveTab("notifications")}

            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${

              activeTab === "notifications"

                ? "bg-blue-600 text-white shadow-lg shadow-blue-100"

                : "text-gray-500 hover:bg-gray-50 hover:text-blue-600"

            }`}

          >

            <Bell size={20} />



            {sidebarOpen && (

              <span className="font-bold text-sm">

                Notifications

              </span>

            )}

          </button>



        </nav>



        {/* BOTTOM MENU */}

        <div className="p-4 border-t border-gray-100 space-y-1">



          {/* PROFILE */}

          <button

            onClick={() => setActiveTab("profile")}

            className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"

          >

            <UserCircle size={20} />



            {sidebarOpen && (

              <span className="font-bold text-sm">

                My Profile

              </span>

            )}

          </button>



          {/* COLLAPSE */}

          <button

            onClick={() => setSidebarOpen(!sidebarOpen)}

            className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"

          >

            {sidebarOpen ? (

              <X size={20} />

            ) : (

              <Menu size={20} />

            )}



            {sidebarOpen && (

              <span className="font-bold text-sm">

                Collapse Menu

              </span>

            )}

          </button>



          {/* LOGOUT */}

          <button

            onClick={handleLogout}

            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"

          >

            <LogOut size={20} />



            {sidebarOpen && (

              <span className="font-bold text-sm">

                Logout

              </span>

            )}

          </button>



        </div>

      </aside>



      {/* MAIN AREA */}

      <div className="flex-1 flex flex-col overflow-hidden">



        {/* HEADER */}

        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between shadow-sm z-20">



          <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">

            {activeTab === "overview" && "Dashboard"}

            {activeTab === "items" && "My Auctions"}

            {activeTab === "create" && "Create Auction Item"}

            {activeTab === "categories" && "Item Categories"}

            {activeTab === "notifications" && "Notifications"}

            {activeTab === "profile" && "My Profile"}

          </h2>



          <div className="flex items-center gap-6">



            {/* NOTIFICATIONS */}

            <button

              onClick={() => setActiveTab("notifications")}

              className={`relative p-2 rounded-full transition-all ${

                activeTab === "notifications"

                  ? "bg-blue-50 text-blue-600"

                  : "text-gray-400 hover:bg-gray-100"

              }`}

            >

              <Bell size={24} />



              {unreadCount > 0 && (

                <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center border-2 border-white font-black">

                  {unreadCount}

                </span>

              )}

            </button>



            {/* SELLER PROFILE */}

            <div

              className="flex items-center gap-3 pl-6 border-l border-gray-200 cursor-pointer group"

              onClick={() => setActiveTab("profile")}

            >

              <div className="text-right hidden sm:block">

                <p className="text-sm font-black text-gray-900 group-hover:text-blue-600">

                  Seller

                </p>



                <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">

                  Auction Seller

                </p>

              </div>



              <div className="w-11 h-11 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">

                <UserCircle size={24} />

              </div>

            </div>



          </div>

        </header>



        {/* CONTENT */}

        <main className="flex-1 overflow-auto p-8 bg-[#f9fafb]">



          <div className="max-w-6xl mx-auto">



            {/* OVERVIEW */}

            {activeTab === "overview" && (

              <div className="space-y-8">



                <SellerGreeting doctorName={""} />



                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">



                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">

                    <div className="flex items-center gap-3 mb-4">

                      <Gavel className="text-blue-600" />

                      <h3 className="font-bold">

                        Total Items

                      </h3>

                    </div>



                    <p className="text-3xl font-black">

                      {auctionItems.length}

                    </p>

                  </div>



                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">

                    <div className="flex items-center gap-3 mb-4">

                      <Package className="text-green-600" />

                      <h3 className="font-bold">

                        Active Items

                      </h3>

                    </div>



                    <p className="text-3xl font-black">

                      {

                        auctionItems.filter(

                          (item) => item.isActive

                        ).length

                      }

                    </p>

                  </div>



                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">

                    <div className="flex items-center gap-3 mb-4">

                      <Tags className="text-purple-600" />

                      <h3 className="font-bold">

                        Categories

                      </h3>

                    </div>



                    <p className="text-sm text-gray-400">

                      Manage your item categories

                    </p>

                  </div>



                </div>



              </div>

            )}



            {/* AUCTION ITEMS */}

            {activeTab === "items" && (

               <AuctionManagement



              />

            )}

              {activeTab === "chat" && (

               <AuctionChat



              />

            )}



            {/* CREATE */}

            {activeTab === "create" && (



               <SellerAuctionItems



              />

            )}



            {/* CATEGORIES */}

            {activeTab === "categories" && (
                <ItemCategoryManagement
                  token={token}
                  API_BASE_URL="https://localhost:7095"
                />
              )}



            {/* NOTIFICATIONS */}

            {activeTab === "notifications" && (

              <NotificationCenter

                setUnreadCount={setUnreadCount}

              />

            )}



            {/* PROFILE */}

            {activeTab === "profile" && (

              <SellerProfile />

            )}



          </div>



        </main>

      </div>

    </div>

  );

}