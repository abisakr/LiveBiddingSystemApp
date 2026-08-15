import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

import {
  Home,
  Gavel,
  Hammer,
  Search,
  MessageSquare,
  LogOut,
  Loader2,
  Clock,
  User,
  Wallet,
  TrendingUp,
  Tag,
  Trophy,
  ArrowUpRight,
} from "lucide-react";

import BuyerProfile from "../components/Buyer/BuyerProfile";
import MyBidsList from "../components/Buyer/MyBidsList";
import AuctionBrowser from "../components/Buyer/AuctionBrowser";
import AuctionChat from "../components/Buyer/AuctionChat";

import { toast } from "react-toastify";

const API_BASE_URL = "https://localhost:7095";

export interface Auction {
  id?: number;
  auctionId?: number;

  title: string;
  description: string;

  startDate: string;
  endDate: string;

  startingBid: number;

  highestBid?: number;
  myBid?: number;
  totalParticipients?: number;

  isClosed?: boolean;

  auctionItemId?: number;

  photo?: string | null;

  category?: string;
  categoryId?: number;

  isParticipant?: boolean;
  isParticipent?: boolean;

  currentBid?: number;

  sellerId?: string;
}

interface Bid {
  id?: number;
  isWinning?: boolean;
  auctionId?: number;
  amount?: number;
}

export default function BuyerDashboard() {
  const { logout, token, user } = useAuth();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("home");

  const [loading, setLoading] = useState(true);

  const [myBids, setMyBids] = useState<Bid[]>([]);

  const [liveAuctions, setLiveAuctions] = useState<Auction[]>([]);

  const [winningCount, setWinningCount] = useState(0);

  const [selectedAuction, setSelectedAuction] =
    useState<Auction | null>(null);

  /*
   * =========================================================
   * FETCH DASHBOARD DATA
   * =========================================================
   */

  const fetchDashboardData = useCallback(async () => {
    if (!token || !user) {
      return;
    }

    setLoading(true);

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      };

      const [allAuctionsRes, myBidsRes] =
        await Promise.all([
          fetch(
            `${API_BASE_URL}/api/Buyer/getAllAuctions`,
            {
              method: "GET",
              headers,
            }
          ),

          fetch(
            `${API_BASE_URL}/api/Buyer/GetMyBidsByUserId/${user.id}`,
            {
              method: "POST",
              headers,
            }
          ),
        ]);

      if (
        allAuctionsRes.status === 401 ||
        myBidsRes.status === 401
      ) {
        toast.error(
          "Session expired. Please login again."
        );

        logout();
        navigate("/");

        return;
      }

      const auctionsJson =
        await allAuctionsRes.json();

      const bidsJson =
        await myBidsRes.json();

      const auctionsArray =
        Array.isArray(auctionsJson)
          ? auctionsJson
          : auctionsJson?.data ||
            auctionsJson?.Data ||
            [];

      const bidsArray =
        Array.isArray(bidsJson)
          ? bidsJson
          : bidsJson?.data ||
            bidsJson?.Data ||
            [];

      setLiveAuctions(auctionsArray);

      setMyBids(bidsArray);

      setWinningCount(
        bidsArray.filter(
          (b: Bid) => b.isWinning === true
        ).length
      );
    } catch (error) {
      console.error(
        "Dashboard error:",
        error
      );

      toast.error(
        "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [
    token,
    user,
    logout,
    navigate,
  ]);

  /*
   * =========================================================
   * INITIAL LOAD
   * =========================================================
   */

  useEffect(() => {
    if (token && user) {
      fetchDashboardData();
    } else {
      navigate("/");
    }
  }, [
    token,
    user,
    fetchDashboardData,
    navigate,
  ]);

  /*
   * =========================================================
   * LOGOUT
   * =========================================================
   */

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  /*
   * =========================================================
   * OPEN AUCTION
   * =========================================================
   */

  const handleOpenAuction = (
    auction: Auction
  ) => {
    setSelectedAuction(auction);
    setActiveTab("browse");
  };

  /*
   * =========================================================
   * OPEN CHAT
   * =========================================================
   */

  const handleOpenChat = (
    auction: Auction
  ) => {
    const participant =
      auction.isParticipant === true ||
      auction.isParticipent === true;

    if (!participant) {
      toast.info(
        "You are not a participant in this auction."
      );

      return;
    }

    setSelectedAuction(auction);
    setActiveTab("chat");
  };

  /*
   * =========================================================
   * BACK FROM CHAT
   * =========================================================
   */

  const handleBackFromChat = () => {
    setActiveTab("browse");
  };

  /*
   * =========================================================
   * LOADING
   * =========================================================
   */

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">

          <Loader2
            className="animate-spin text-indigo-600"
            size={48}
          />

          <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">
            Loading Dashboard...
          </p>

        </div>
      </div>
    );
  }

  /*
   * =========================================================
   * MAIN
   * =========================================================
   */

  return (
    <div className="flex h-screen bg-white overflow-hidden">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="w-72 bg-slate-900 text-white shadow-2xl flex flex-col flex-shrink-0">

        {/* LOGO */}

        <div className="p-8">

          <div className="flex items-center gap-3">

            <div className="bg-indigo-600 p-2 rounded-xl">
              <Gavel size={24} />
            </div>

            <h1 className="text-2xl font-black tracking-tighter italic">
              BidLive
            </h1>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav className="mt-4 flex-1 px-4 space-y-2">

          {/* MARKETPLACE */}

          <button
            onClick={() => {
              setActiveTab("home");
              setSelectedAuction(null);
            }}
            className={`w-full text-left px-6 py-4 flex items-center gap-4 rounded-2xl transition-all ${
              activeTab === "home"
                ? "bg-indigo-600 text-white font-bold"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Home size={20} />

            <span className="text-sm font-black uppercase tracking-widest">
              Marketplace
            </span>
          </button>

          {/* BROWSE */}

          <button
            onClick={() => {
              setActiveTab("browse");
              setSelectedAuction(null);
            }}
            className={`w-full text-left px-6 py-4 flex items-center gap-4 rounded-2xl transition-all ${
              activeTab === "browse"
                ? "bg-indigo-600 text-white font-bold"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Search size={20} />

            <span className="text-sm font-black uppercase tracking-widest">
              Browse
            </span>
          </button>

          {/* MY BIDS */}

          <button
            onClick={() => {
              setActiveTab("my-bids");
              setSelectedAuction(null);
            }}
            className={`w-full text-left px-6 py-4 flex items-center gap-4 rounded-2xl transition-all ${
              activeTab === "my-bids"
                ? "bg-indigo-600 text-white font-bold"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <TrendingUp size={20} />

            <span className="text-sm font-black uppercase tracking-widest">
              My Bids
            </span>
          </button>

          {/* CHAT */}

          <button
            onClick={() => {
              if (!selectedAuction) {
                toast.info(
                  "Open a participating auction first."
                );

                return;
              }

              handleOpenChat(
                selectedAuction
              );
            }}
            disabled={
              !selectedAuction ||
              !(
                selectedAuction.isParticipant ===
                  true ||
                selectedAuction.isParticipent ===
                  true
              )
            }
            className={`w-full text-left px-6 py-4 flex items-center gap-4 rounded-2xl transition-all ${
              activeTab === "chat"
                ? "bg-indigo-600 text-white font-bold"
                : "text-slate-400 hover:bg-slate-800"
            } ${
              !selectedAuction ||
              !(
                selectedAuction.isParticipant ===
                  true ||
                selectedAuction.isParticipent ===
                  true
              )
                ? "opacity-40 cursor-not-allowed"
                : ""
            }`}
          >
            <MessageSquare size={20} />

            <span className="text-sm font-black uppercase tracking-widest">
              Chat
            </span>
          </button>

        </nav>

        {/* LOGOUT */}

        <div className="p-6">

          <button
            onClick={handleLogout}
            className="w-full py-4 rounded-2xl bg-slate-800 hover:bg-red-500 text-slate-300 hover:text-white font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3"
          >
            <LogOut size={17} />

            Logout
          </button>

        </div>

      </aside>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">

        {/* HEADER */}

        <header className="bg-white border-b border-slate-100 p-6 px-10 flex justify-between items-center flex-shrink-0">

          <h2 className="text-2xl font-black text-slate-900 tracking-tight italic">
            Welcome,{" "}
            {user?.name?.split(" ")[0] ||
              "Buyer"}
            !
          </h2>

          <div
            onClick={() => {
              setActiveTab("profile");
              setSelectedAuction(null);
            }}
            className="flex items-center gap-4 cursor-pointer group"
          >

            <div className="text-right">

              <p className="text-sm font-black text-slate-900 uppercase">
                {user?.name}
              </p>

              <p className="text-[9px] text-indigo-600 font-black uppercase tracking-widest">
                Verified Buyer
              </p>

            </div>

            <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 overflow-hidden group-hover:ring-2 ring-indigo-500 transition-all">

              {user?.photo ? (
                <img
                  src={`${API_BASE_URL}${user.photo}`}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={24} />
              )}

            </div>

          </div>

        </header>

        {/* CONTENT */}

        <main className="flex-1 overflow-auto p-10">

          <div className="max-w-7xl mx-auto">

            {/* =================================================
                HOME
            ================================================= */}

            {activeTab === "home" && (
              <div className="space-y-10 animate-fadeIn">

                {/* STATISTICS */}

                <div className="grid md:grid-cols-4 gap-6">

                  <div className="bg-white rounded-[2rem] border border-slate-100 p-8">

                    <Tag
                      className="text-indigo-600"
                      size={24}
                    />

                    <h3 className="text-slate-400 text-[10px] font-black uppercase mt-4">
                      Active Bids
                    </h3>

                    <p className="text-4xl font-black text-slate-900 mt-1">
                      {myBids.length}
                    </p>

                  </div>

                  <div className="bg-white rounded-[2rem] border border-slate-100 p-8">

                    <Trophy
                      className="text-amber-500"
                      size={24}
                    />

                    <h3 className="text-slate-400 text-[10px] font-black uppercase mt-4">
                      Won
                    </h3>

                    <p className="text-4xl font-black text-slate-900 mt-1">
                      {winningCount}
                    </p>

                  </div>

                  <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-100">

                    <Wallet
                      className="text-indigo-200"
                      size={24}
                    />

                    <h3 className="text-indigo-200 text-[10px] font-black uppercase mt-4">
                      Balance
                    </h3>

                    <p className="text-4xl font-black mt-1">
                      $4,250
                    </p>

                  </div>

                  <div className="bg-white rounded-[2rem] border border-slate-100 p-8">

                    <Clock
                      className="text-red-500"
                      size={24}
                    />

                    <h3 className="text-slate-400 text-[10px] font-black uppercase mt-4">
                      Auctions
                    </h3>

                    <p className="text-4xl font-black text-slate-900 mt-1">
                      {liveAuctions.length}
                    </p>

                  </div>

                </div>

                {/* HOT AUCTIONS */}

                <div className="bg-white rounded-[3rem] border border-slate-100 p-10">

                  <div className="flex justify-between items-center mb-10">

                    <h3 className="text-2xl font-black flex items-center gap-3">

                      <TrendingUp className="text-indigo-600" />

                      Hot Auctions

                    </h3>

                    <button
                      onClick={() =>
                        setActiveTab("browse")
                      }
                      className="text-xs font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-800"
                    >
                      View All
                    </button>

                  </div>

                  <div className="grid md:grid-cols-2 gap-6">

                    {liveAuctions
                      .slice(0, 4)
                      .map((auction) => (

                        <div
                          key={
                            auction.auctionId ??
                            auction.id
                          }
                          className="flex items-center gap-6 p-6 rounded-[2.5rem] bg-slate-50/50 hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-indigo-100"
                        >

                          {/* IMAGE */}

                          <div className="w-24 h-24 bg-white rounded-3xl overflow-hidden border border-slate-100 flex-shrink-0">

                            {auction.photo ? (

                              <img
                                src={`${API_BASE_URL}${auction.photo}`}
                                className="w-full h-full object-cover"
                                alt={auction.title}
                              />

                            ) : (

                              <Hammer className="w-full h-full p-6 text-slate-200" />

                            )}

                          </div>

                          {/* INFO */}

                          <div className="flex-1">

                            <h4 className="font-black text-slate-900">
                              {auction.title}
                            </h4>

                            <p className="text-xl font-black text-slate-900 mt-2">
                              $
                              {Number(
                                auction.highestBid ||
                                  auction.startingBid ||
                                  0
                              ).toLocaleString()}
                            </p>

                            <div className="flex gap-2 mt-4">

                              <button
                                onClick={() =>
                                  handleOpenAuction(
                                    auction
                                  )
                                }
                                className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                              >
                                <ArrowUpRight
                                  size={18}
                                />
                              </button>

                              {(auction.isParticipant ===
                                true ||
                                auction.isParticipent ===
                                  true) && (
                                <button
                                  onClick={() =>
                                    handleOpenChat(
                                      auction
                                    )
                                  }
                                  className="p-2 bg-slate-900 text-white rounded-xl hover:bg-indigo-600"
                                >
                                  <MessageSquare
                                    size={18}
                                  />
                                </button>
                              )}

                            </div>

                          </div>

                        </div>

                      ))}

                  </div>

                </div>

              </div>
            )}

            {/* PROFILE */}

            {activeTab === "profile" && (
              <BuyerProfile />
            )}

            {/* BROWSE */}

            {activeTab === "browse" && (
              <AuctionBrowser
                selectedAuction={
                  selectedAuction
                }
                onSelectAuction={
                  setSelectedAuction
                }
                onOpenChat={
                  handleOpenChat
                }
              />
            )}

            {/* MY BIDS */}

            {activeTab === "my-bids" && (
              <MyBidsList />
            )}

            {/* CHAT */}

            {activeTab === "chat" &&
              selectedAuction && (
                <AuctionChat
                  auction={
                    selectedAuction
                  }
                  onBack={
                    handleBackFromChat
                  }
                />
              )}

          </div>

        </main>

      </div>

    </div>
  );
}