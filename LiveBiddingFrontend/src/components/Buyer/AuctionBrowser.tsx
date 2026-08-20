import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import {
  Search,
  Gavel,
  Clock,
  ArrowLeft,
  ArrowRight,
  Hammer,
  Loader2,
  ChevronRight,
  Info,
  MessageSquare,
  Users,
  X,
} from "lucide-react";

import { toast } from "react-toastify";
import * as signalR from "@microsoft/signalr";

const API_BASE_URL = "https://localhost:7095";
const HUB_URL = `${API_BASE_URL}/chatHub`;

interface Category {
  id: number;
  name: string;
}

export interface Auction {
  id?: number;
  auctionId?: number;

  title: string;
  description: string;

  photo?: string | null;

  category?: string;
  categoryId?: number;

  startDate: string;
  endDate: string;

  startingBid: number;

  highestBid?: number;
  myBid?: number;
  totalParticipients?: number;

  isParticipant?: boolean;
  isParticipent?: boolean;

  isClosed?: boolean;

  auctionItemId?: number;
}

interface AuctionBrowserProps {
  selectedAuction: Auction | null;

  onSelectAuction: (
    auction: Auction | null
  ) => void;

  onOpenChat: (
    auction: Auction
  ) => void;
}

interface BidUpdate {
  auctionId: number;
  highestBid: number;
  participantCount: number;
}

export default function AuctionBrowser({
  selectedAuction,
  onSelectAuction,
  onOpenChat,
}: AuctionBrowserProps) {

  const [auctions, setAuctions] =
    useState<Auction[]>([]);

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [categoriesLoading, setCategoriesLoading] =
    useState(true);

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [viewingAuction, setViewingAuction] =
    useState<Auction | null>(
      selectedAuction
    );

  const [searchQuery, setSearchQuery] =
    useState("");

  const [showBidModal, setShowBidModal] =
    useState(false);

  const [bidAmount, setBidAmount] =
    useState("");

  const [placingBid, setPlacingBid] =
    useState(false);

  /*
   * =========================================================
   * SIGNALR CONNECTION REF
   * =========================================================
   */

  const connectionRef =
    useRef<signalR.HubConnection | null>(null);

  /*
   * Keep latest callback without rebuilding connection.
   */

  const onSelectAuctionRef =
    useRef(onSelectAuction);

  useEffect(() => {
    onSelectAuctionRef.current =
      onSelectAuction;
  }, [onSelectAuction]);

  /*
   * =========================================================
   * SYNC SELECTED AUCTION
   * =========================================================
   */

  useEffect(() => {

    if (selectedAuction) {

      setViewingAuction(
        selectedAuction
      );

    }

  }, [selectedAuction]);

  /*
   * =========================================================
   * SIGNALR BID UPDATE
   * =========================================================
   *
   * Backend sends:
   *
   * {
   *   auctionId: 7,
   *   highestBid: 448,
   *   participantCount: 3
   * }
   *
   * =========================================================
   */

  useEffect(() => {

    let mounted = true;

    const startSignalR =
      async () => {

        try {

          const token =
            localStorage.getItem("token");

          if (!token) {

            console.error(
              "No authentication token found."
            );

            return;
          }

          /*
           * Prevent duplicate connections.
           */

          if (
            connectionRef.current &&
            (
              connectionRef.current.state ===
                signalR.HubConnectionState.Connected ||
              connectionRef.current.state ===
                signalR.HubConnectionState.Connecting ||
              connectionRef.current.state ===
                signalR.HubConnectionState.Reconnecting
            )
          ) {

            return;
          }

          const connection =
            new signalR.HubConnectionBuilder()
              .withUrl(HUB_URL, {
                accessTokenFactory: () =>
                  localStorage.getItem("token") || "",
              })
              .withAutomaticReconnect([
                0,
                2000,
                5000,
                10000,
              ])
              .configureLogging(
                signalR.LogLevel.Information
              )
              .build();

          connectionRef.current =
            connection;

          /*
           * =================================================
           * RECEIVE BID UPDATE
           * =================================================
           */

          connection.on(
            "BidUpdate",
            (
              payload: BidUpdate
            ) => {

              console.log(
                "🔥 BID UPDATE RECEIVED:",
                payload
              );

              /*
               * IMPORTANT:
               *
               * SignalR JSON from ASP.NET Core
               * should arrive as:
               *
               * auctionId
               * highestBid
               * participantCount
               *
               * Don't reject it just because
               * of unnecessary validation.
               */

              if (
                payload == null ||
                payload.auctionId == null
              ) {

                console.error(
                  "❌ Invalid BidUpdate payload:",
                  payload
                );

                return;
              }

              const auctionId =
                Number(
                  payload.auctionId
                );

              const highestBid =
                Number(
                  payload.highestBid
                );

              const participantCount =
                Number(
                  payload.participantCount
                );

              if (
                !Number.isFinite(
                  auctionId
                )
              ) {

                console.error(
                  "❌ Invalid auctionId:",
                  payload
                );

                return;
              }

              if (
                !Number.isFinite(
                  highestBid
                )
              ) {

                console.error(
                  "❌ Invalid highestBid:",
                  payload
                );

                return;
              }

              if (
                !Number.isFinite(
                  participantCount
                )
              ) {

                console.error(
                  "❌ Invalid participantCount:",
                  payload
                );

                return;
              }

              /*
               * =================================================
               * UPDATE ALL AUCTIONS
               * =================================================
               */

              setAuctions(
                (currentAuctions) => {

                  const updated =
                    currentAuctions.map(
                      (auction) => {

                        const currentId =
                          Number(
                            auction.auctionId ??
                            auction.id
                          );

                        if (
                          currentId !==
                          auctionId
                        ) {

                          return auction;
                        }

                        console.log(
                          "✅ Updating auction:",
                          auctionId,
                          "Bid:",
                          highestBid,
                          "Participants:",
                          participantCount
                        );

                        return {
                          ...auction,

                          highestBid:
                            highestBid,

                          totalParticipients:
                            participantCount,
                        };

                      }
                    );

                  return updated;
                }
              );

              /*
               * =================================================
               * UPDATE CURRENT DETAIL VIEW
               * =================================================
               */

              setViewingAuction(
                (currentAuction) => {

                  if (
                    !currentAuction
                  ) {

                    return currentAuction;
                  }

                  const currentId =
                    Number(
                      currentAuction.auctionId ??
                      currentAuction.id
                    );

                  if (
                    currentId !==
                    auctionId
                  ) {

                    return currentAuction;
                  }

                  const updatedAuction =
                    {
                      ...currentAuction,

                      highestBid:
                        highestBid,

                      totalParticipients:
                        participantCount,
                    };

                  /*
                   * Do NOT call parent setState
                   * synchronously from render.
                   *
                   * This is inside the SignalR
                   * event callback, so it is safe.
                   */

                  setTimeout(() => {

                    if (mounted) {

                      onSelectAuctionRef.current(
                        updatedAuction
                      );

                    }

                  }, 0);

                  return updatedAuction;
                }
              );

            }
          );

          /*
           * Connection events
           */

          connection.onreconnecting(
            (error) => {

              console.warn(
                "⚠️ SignalR reconnecting:",
                error
              );

            }
          );

          connection.onreconnected(
            (connectionId) => {

              console.log(
                "✅ SignalR reconnected:",
                connectionId
              );

            }
          );

          connection.onclose(
            (error) => {

              console.warn(
                "⚠️ SignalR connection closed:",
                error
              );

            }
          );

          /*
           * START CONNECTION
           */

          await connection.start();

          if (!mounted) {

            await connection.stop();

            return;
          }

          console.log(
            "✅ SignalR connected:",
            connection.connectionId
          );

        } catch (error) {

          console.error(
            "❌ SignalR connection failed:",
            error
          );

        }
      };

    startSignalR();

    /*
     * =========================================================
     * CLEANUP
     * =========================================================
     */

    return () => {

      mounted = false;

      const connection =
        connectionRef.current;

      if (connection) {

        connection
          .stop()
          .catch(() => {});

        connectionRef.current =
          null;

      }

    };

  }, []);

  /*
   * =========================================================
   * FETCH CATEGORIES
   * =========================================================
   */

  const fetchCategories =
    useCallback(
      async () => {

        try {

          setCategoriesLoading(
            true
          );

          const token =
            localStorage.getItem(
              "token"
            );

          const response =
            await fetch(
              `${API_BASE_URL}/api/SellerAuction/getAllAuctionCategories`,
              {
                method: "GET",
                headers: {
                  Authorization:
                    `Bearer ${token}`,
                  Accept: "*/*",
                },
              }
            );

          const json =
            await response.json();

          if (!response.ok) {

            toast.error(
              json?.message ||
                json?.Message ||
                "Failed to load categories"
            );

            return;
          }

          const data =
            json?.data ||
            json?.Data ||
            (
              Array.isArray(json)
                ? json
                : []
            );

          setCategories(data);

        } catch (error) {

          console.error(
            "Category fetch error:",
            error
          );

          toast.error(
            "Failed to load auction categories"
          );

        } finally {

          setCategoriesLoading(
            false
          );

        }

      },
      []
    );

  /*
   * =========================================================
   * FETCH AUCTIONS
   * =========================================================
   */

  const fetchAuctions =
    useCallback(
      async () => {

        try {

          setLoading(true);

          const token =
            localStorage.getItem(
              "token"
            );

          let endpoint = "";

          if (
            selectedCategory ===
            "All"
          ) {

            endpoint =
              `${API_BASE_URL}/api/Buyer/getAllAuctions`;

          } else {

            endpoint =
              `${API_BASE_URL}/api/Buyer/getAuctionsByCategory/${selectedCategory}`;

          }

          const response =
            await fetch(
              endpoint,
              {
                method: "GET",
                headers: {
                  Authorization:
                    `Bearer ${token}`,
                  Accept: "*/*",
                },
              }
            );

          const json =
            await response.json();

          if (!response.ok) {

            toast.error(
              json?.message ||
                json?.Message ||
                "Failed to load auctions"
            );

            setAuctions([]);

            return;
          }

          const data =
            json?.data ||
            json?.Data ||
            (
              Array.isArray(json)
                ? json
                : []
            );

          /*
           * =================================================
           * IMPORTANT
           *
           * Merge fetched data normally.
           * SignalR will subsequently update the values.
           * =================================================
           */

          setAuctions(data);

          /*
           * Don't call onSelectAuction here
           * during rendering.
           */

          setViewingAuction(
            (currentAuction) => {

              if (
                !currentAuction
              ) {

                return null;
              }

              const currentId =
                Number(
                  currentAuction.auctionId ??
                  currentAuction.id
                );

              const updated =
                data.find(
                  (a: Auction) =>
                    Number(
                      a.auctionId ??
                      a.id
                    ) === currentId
                );

              return (
                updated ??
                currentAuction
              );

            }
          );

        } catch (error) {

          console.error(
            "Auction fetch error:",
            error
          );

          toast.error(
            "Failed to load auctions"
          );

          setAuctions([]);

        } finally {

          setLoading(false);

        }

      },
      [selectedCategory]
    );

  /*
   * =========================================================
   * INITIAL LOAD
   * =========================================================
   */

  useEffect(() => {

    fetchCategories();

  }, [fetchCategories]);

  useEffect(() => {

    fetchAuctions();

  }, [fetchAuctions]);

  /*
   * =========================================================
   * TIME REMAINING
   * =========================================================
   */

  const getTimeRemaining =
    (
      endDate: string
    ) => {

      const end =
        new Date(
          endDate
        ).getTime();

      const now =
        new Date().getTime();

      const total =
        end - now;

      if (
        total <= 0
      ) {

        return "Expired";

      }

      const days =
        Math.floor(
          total /
            (1000 *
              60 *
              60 *
              24)
        );

      const hours =
        Math.floor(
          (
            total /
              (1000 *
                60 *
                60)
          ) % 24
        );

      const minutes =
        Math.floor(
          (
            total /
              (1000 *
                60)
          ) % 60
        );

      if (
        days > 0
      ) {

        return `${days}d ${hours}h left`;

      }

      if (
        hours > 0
      ) {

        return `${hours}h ${minutes}m left`;

      }

      return `${minutes}m remaining`;

    };

  /*
   * =========================================================
   * DATE
   * =========================================================
   */

  const formatDateTime =
    (
      dateString: string
    ) => {

      if (!dateString) {

        return "-";

      }

      const date =
        new Date(
          dateString
        );

      if (
        Number.isNaN(
          date.getTime()
        )
      ) {

        return "-";

      }

      return date.toLocaleString(
        "en-US",
        {
          dateStyle:
            "medium",
          timeStyle:
            "short",
        }
      );

    };

  /*
   * =========================================================
   * IMAGE
   * =========================================================
   */

  const getImageUrl =
    (
      photo?: string | null
    ) => {

      if (!photo) {

        return null;

      }

      if (
        photo.startsWith(
          "http://"
        ) ||
        photo.startsWith(
          "https://"
        ) ||
        photo.startsWith(
          "data:image"
        )
      ) {

        return photo;

      }

      return `${API_BASE_URL}${photo}`;

    };

  /*
   * =========================================================
   * PARTICIPANT
   * =========================================================
   */

  const isParticipant =
    (
      auction: Auction
    ) => {

      return (
        auction.isParticipant ===
          true ||
        auction.isParticipent ===
          true
      );

    };

  /*
   * =========================================================
   * CAN BID
   * =========================================================
   */

  const canBid =
    (
      auction: Auction
    ) => {

      const now =
        new Date().getTime();

      const start =
        new Date(
          auction.startDate
        ).getTime();

      const end =
        new Date(
          auction.endDate
        ).getTime();

      if (
        auction.isClosed
      ) {

        return false;

      }

      if (
        now < start
      ) {

        return false;

      }

      if (
        now >= end
      ) {

        return false;

      }

      return true;

    };

  /*
   * =========================================================
   * MINIMUM BID
   * =========================================================
   */

  const getMinimumBid =
    (
      auction: Auction
    ) => {

      const startingBid =
        Number(
          auction.startingBid
        ) || 0;

      const highestBid =
        Number(
          auction.highestBid
        ) || 0;

      if (
        highestBid <= 0
      ) {

        return startingBid;

      }

      return (
        highestBid + 1
      );

    };

  /*
   * =========================================================
   * OPEN BID MODAL
   * =========================================================
   */

  const openBidModal =
    (
      auction: Auction
    ) => {

      if (
        !canBid(
          auction
        )
      ) {

        toast.warning(
          "This auction is not currently available for bidding."
        );

        return;

      }

      const minimumBid =
        getMinimumBid(
          auction
        );

      setBidAmount(
        minimumBid.toString()
      );

      setViewingAuction(
        auction
      );

      /*
       * This is an event handler,
       * so parent update is safe.
       */

      onSelectAuction(
        auction
      );

      setShowBidModal(
        true
      );

    };

  /*
   * =========================================================
   * PLACE BID
   * =========================================================
   */

  const handlePlaceBid =
    async () => {

      if (
        !viewingAuction
      ) {

        return;

      }

      const amount =
        Number(
          bidAmount
        );

      if (
        !amount ||
        amount <= 0
      ) {

        toast.error(
          "Please enter a valid bid amount."
        );

        return;

      }

      const minimumBid =
        getMinimumBid(
          viewingAuction
        );

      if (
        amount <
        minimumBid
      ) {

        toast.error(
          `Minimum bid is $${minimumBid.toLocaleString()}`
        );

        return;

      }

      if (
        !canBid(
          viewingAuction
        )
      ) {

        toast.error(
          "This auction is no longer available for bidding."
        );

        return;

      }

      try {

        setPlacingBid(
          true
        );

        const token =
          localStorage.getItem(
            "token"
          );

        const auctionId =
          viewingAuction.auctionId ??
          viewingAuction.id;

        if (!auctionId) {

          toast.error(
            "Auction ID is missing."
          );

          return;

        }

        const endpoint =
          `${API_BASE_URL}/api/Buyer/placeBid` +
          `?Amount=${encodeURIComponent(
            amount
          )}` +
          `&AuctionId=${encodeURIComponent(
            auctionId
          )}`;

        const response =
          await fetch(
            endpoint,
            {
              method: "POST",
              headers: {
                Authorization:
                  `Bearer ${token}`,
                Accept: "*/*",
              },
            }
          );

        const json =
          await response.json();

        if (
          !response.ok
        ) {

          toast.error(
            json?.message ||
              json?.Message ||
              "Failed to place bid."
          );

          return;

        }

        if (
          json?.success === false ||
          json?.Success === false
        ) {

          toast.error(
            json?.message ||
              json?.Message ||
              "Bid was not placed."
          );

          return;

        }

        toast.success(
          "Your bid has been placed successfully!"
        );

        setShowBidModal(
          false
        );

        setBidAmount("");

        /*
         * SignalR will update everyone.
         *
         * We can fetch here as a fallback for
         * the bidder's own myBid value.
         */

        await fetchAuctions();

      } catch (error) {

        console.error(
          "Place bid error:",
          error
        );

        toast.error(
          "Something went wrong while placing your bid."
        );

      } finally {

        setPlacingBid(
          false
        );

      }

    };

  /*
   * =========================================================
   * SEARCH
   * =========================================================
   */

  const filteredAuctions =
    auctions.filter(
      (
        auction
      ) => {

        const query =
          searchQuery
            .trim()
            .toLowerCase();

        if (!query) {

          return true;

        }

        return (
          auction.title
            ?.toLowerCase()
            .includes(query) ||
          auction.description
            ?.toLowerCase()
            .includes(query) ||
          auction.category
            ?.toLowerCase()
            .includes(query)
        );

      }
    );

  /*
   * =========================================================
   * DETAIL VIEW
   * =========================================================
   */

  if (
    viewingAuction
  ) {

    const imageUrl =
      getImageUrl(
        viewingAuction.photo
      );

    const participant =
      isParticipant(
        viewingAuction
      );

    const minimumBid =
      getMinimumBid(
        viewingAuction
      );

    const activeBid =
      Number(
        viewingAuction.highestBid
      ) > 0
        ? Number(
            viewingAuction.highestBid
          )
        : Number(
            viewingAuction.startingBid
          );

    return (
      <>
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 min-h-full animate-fadeIn overflow-hidden">

          <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 p-6 flex items-center justify-between">

            <button
              onClick={() => {

                setViewingAuction(
                  null
                );

                onSelectAuction(
                  null
                );

              }}
              className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 font-black uppercase text-xs tracking-widest"
            >
              <ArrowLeft size={18} />
              Back to Marketplace
            </button>

            <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
              Auction ID:{" "}
              {viewingAuction.auctionId ??
                viewingAuction.id}
            </div>

          </div>

          <div className="max-w-6xl mx-auto p-10">

            <div className="grid lg:grid-cols-2 gap-12">

              <div className="space-y-6">

                <div className="w-full aspect-square rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100 bg-slate-100">

                  {imageUrl ? (

                    <img
                      src={imageUrl}
                      className="w-full h-full object-cover"
                      alt={
                        viewingAuction.title
                      }
                    />

                  ) : (

                    <div className="w-full h-full flex items-center justify-center">

                      <Hammer
                        size={80}
                        className="text-slate-200"
                      />

                    </div>

                  )}

                </div>

                <div className="flex gap-4">

                  <div className="flex-1 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">

                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">
                      Starts
                    </p>

                    <p className="font-bold text-slate-700">
                      {formatDateTime(
                        viewingAuction.startDate
                      )}
                    </p>

                  </div>

                  <div className="flex-1 bg-red-50 p-6 rounded-[2rem] border border-red-100">

                    <p className="text-[10px] font-black text-red-400 uppercase mb-1">
                      Ends
                    </p>

                    <p className="font-bold text-red-700">
                      {formatDateTime(
                        viewingAuction.endDate
                      )}
                    </p>

                  </div>

                </div>

              </div>

              <div className="space-y-6">

                <div>

                  <span className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-indigo-100">
                    {viewingAuction.category ||
                      "Auction"}
                  </span>

                  <h1 className="text-5xl font-black text-slate-900 mt-4 leading-tight italic">
                    {viewingAuction.title}
                  </h1>

                </div>

                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">

                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">

                    <Info
                      size={16}
                      className="text-indigo-600"
                    />

                    Item Description

                  </h3>

                  <p className="text-slate-600 leading-relaxed font-medium text-lg">
                    {viewingAuction.description}
                  </p>

                </div>

                <div className="grid grid-cols-2 gap-4">

                  <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100">

                    <p className="text-[9px] font-black text-slate-400 uppercase">
                      Starting Bid
                    </p>

                    <p className="text-2xl font-black text-slate-900 mt-2">
                      $
                      {Number(
                        viewingAuction.startingBid
                      ).toLocaleString()}
                    </p>

                  </div>

                  <div className="bg-indigo-50 rounded-3xl p-5 border border-indigo-100">

                    <p className="text-[9px] font-black text-indigo-400 uppercase">
                      Highest Bid
                    </p>

                    <p className="text-2xl font-black text-indigo-700 mt-2">

                      $
                      {Number(
                        viewingAuction.highestBid ||
                          0
                      ).toLocaleString()}

                    </p>

                  </div>

                  <div className="bg-emerald-50 rounded-3xl p-5 border border-emerald-100">

                    <p className="text-[9px] font-black text-emerald-500 uppercase">
                      My Highest Bid
                    </p>

                    <p className="text-2xl font-black text-emerald-700 mt-2">

                      $
                      {Number(
                        viewingAuction.myBid ||
                          0
                      ).toLocaleString()}

                    </p>

                  </div>

                  <div className="bg-amber-50 rounded-3xl p-5 border border-amber-100">

                    <p className="text-[9px] font-black text-amber-500 uppercase flex items-center gap-1">

                      <Users size={12} />

                      Participants

                    </p>

                    <p className="text-2xl font-black text-amber-700 mt-2">

                      {viewingAuction.totalParticipients ||
                        0}

                    </p>

                  </div>

                </div>

                <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">

                  <div className="absolute top-0 right-0 p-8 opacity-10">

                    <Gavel size={80} />

                  </div>

                  <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">
                    Bidding Portal
                  </p>

                  <div className="flex items-end gap-3 mb-2">

                    <span className="text-4xl font-black">

                      $
                      {activeBid.toLocaleString()}

                    </span>

                    <span className="text-slate-500 mb-1 font-bold">
                      Current Bid
                    </span>

                  </div>

                  <p className="text-slate-500 text-xs mb-6">

                    Minimum next bid:{" "}

                    <span className="text-indigo-400 font-bold">

                      $
                      {minimumBid.toLocaleString()}

                    </span>

                  </p>

                  <div className="flex gap-3">

                    <button
                      onClick={() =>
                        openBidModal(
                          viewingAuction
                        )
                      }
                      disabled={
                        !canBid(
                          viewingAuction
                        )
                      }
                      className={`flex-1 py-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 ${
                        canBid(
                          viewingAuction
                        )
                          ? "bg-indigo-600 hover:bg-indigo-500"
                          : "bg-slate-700 text-slate-500 cursor-not-allowed"
                      }`}
                    >

                      {canBid(
                        viewingAuction
                      )
                        ? "Place Your Bid"
                        : "Bidding Closed"}

                      <ArrowRight size={20} />

                    </button>

                    {participant && (

                      <button
                        onClick={() =>
                          onOpenChat(
                            viewingAuction
                          )
                        }
                        className="w-16 bg-emerald-500 py-5 rounded-2xl flex items-center justify-center"
                      >

                        <MessageSquare
                          size={22}
                        />

                      </button>

                    )}

                  </div>

                  {participant && (

                    <div className="mt-5 flex items-center gap-2 text-emerald-400 text-xs font-bold">

                      <MessageSquare
                        size={14}
                      />

                      You are participating
                      in this auction.

                    </div>

                  )}

                </div>

              </div>

            </div>

          </div>

        </div>

        {showBidModal && (

          <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-6">

            <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl p-8">

              <div className="flex items-center justify-between mb-8">

                <div>

                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">
                    Place Your Bid
                  </p>

                  <h2 className="text-2xl font-black text-slate-900 mt-1">
                    {viewingAuction.title}
                  </h2>

                </div>

                <button
                  onClick={() =>
                    setShowBidModal(
                      false
                    )
                  }
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center"
                >

                  <X size={20} />

                </button>

              </div>

              <div className="bg-slate-50 rounded-3xl p-6 mb-6">

                <div className="flex justify-between">

                  <div>

                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                      Current Highest Bid
                    </p>

                    <p className="text-2xl font-black text-slate-900 mt-1">

                      $
                      {Number(
                        viewingAuction.highestBid ||
                          0
                      ).toLocaleString()}

                    </p>

                  </div>

                  <div>

                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                      Minimum Bid
                    </p>

                    <p className="text-2xl font-black text-indigo-600 mt-1">

                      $
                      {minimumBid.toLocaleString()}

                    </p>

                  </div>

                </div>

              </div>

              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Your Bid Amount
              </label>

              <div className="relative mt-3">

                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-black">
                  $
                </span>

                <input
                  type="number"
                  min={minimumBid}
                  value={bidAmount}
                  onChange={(e) =>
                    setBidAmount(
                      e.target.value
                    )
                  }
                  className="w-full pl-10 pr-5 py-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-2xl font-black text-slate-900"
                />

              </div>

              <div className="flex gap-3 mt-8">

                <button
                  onClick={() =>
                    setShowBidModal(
                      false
                    )
                  }
                  disabled={
                    placingBid
                  }
                  className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-600 font-black uppercase text-xs tracking-widest"
                >
                  Cancel
                </button>

                <button
                  onClick={
                    handlePlaceBid
                  }
                  disabled={
                    placingBid
                  }
                  className="flex-1 py-4 rounded-2xl bg-indigo-600 text-white font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
                >

                  {placingBid ? (

                    <>
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />

                      Placing...
                    </>

                  ) : (

                    <>
                      <Gavel size={18} />

                      Confirm Bid
                    </>

                  )}

                </button>

              </div>

            </div>

          </div>

        )}

      </>
    );
  }

  /*
   * =========================================================
   * LIST VIEW
   * =========================================================
   */

  return (

    <div className="space-y-8 animate-fadeIn">

      <div className="space-y-6">

        <div className="flex flex-col md:flex-row gap-4">

          <div className="relative flex-1">

            <Search
              className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />

            <input
              type="text"
              placeholder="Search auctions..."
              className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[2rem] outline-none font-bold text-slate-700 shadow-sm"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
            />

          </div>

          <div className="bg-white p-2 rounded-[2rem] border border-slate-100 flex gap-1 overflow-x-auto">

            <button
              onClick={() =>
                setSelectedCategory(
                  "All"
                )
              }
              className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest ${
                selectedCategory ===
                "All"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-50"
              }`}
            >
              All
            </button>

            {categoriesLoading ? (

              <div className="px-6 py-3">

                <Loader2
                  size={16}
                  className="animate-spin text-indigo-500"
                />

              </div>

            ) : (

              categories.map(
                (
                  category
                ) => (

                  <button
                    key={
                      category.id
                    }
                    onClick={() =>
                      setSelectedCategory(
                        category.id.toString()
                      )
                    }
                    className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${
                      selectedCategory ===
                      category.id.toString()
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:bg-slate-50"
                    }`}
                  >
                    {category.name}
                  </button>

                )
              )

            )}

          </div>

        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

        {loading ? (

          <div className="col-span-full flex flex-col items-center py-20">

            <Loader2
              className="animate-spin text-indigo-600"
              size={48}
            />

            <p className="text-slate-400 font-black text-xs uppercase tracking-[0.3em] mt-4">
              Loading Auctions...
            </p>

          </div>

        ) : filteredAuctions.length ===
          0 ? (

          <div className="col-span-full text-center py-20 bg-white rounded-[3rem]">

            <Hammer
              size={60}
              className="mx-auto text-slate-200 mb-4"
            />

            <p className="text-slate-500 font-black uppercase text-sm tracking-widest">
              No active auctions
            </p>

          </div>

        ) : (

          filteredAuctions.map(
            (
              auction
            ) => {

              const imageUrl =
                getImageUrl(
                  auction.photo
                );

              const participant =
                isParticipant(
                  auction
                );

              const currentBid =
                Number(
                  auction.highestBid
                ) > 0
                  ? Number(
                      auction.highestBid
                    )
                  : Number(
                      auction.startingBid
                    );

              return (

                <div
                  key={
                    auction.auctionId ??
                    auction.id
                  }
                  onClick={() => {

                    setViewingAuction(
                      auction
                    );

                    onSelectAuction(
                      auction
                    );

                  }}
                  className="bg-white p-5 rounded-[2.8rem] border border-slate-100 flex flex-col gap-6 shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all cursor-pointer group"
                >

                  <div className="relative w-full aspect-[4/3] rounded-[2.2rem] overflow-hidden bg-slate-100">

                    {imageUrl ? (

                      <img
                        src={imageUrl}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt={
                          auction.title
                        }
                      />

                    ) : (

                      <div className="w-full h-full flex items-center justify-center">

                        <Hammer
                          size={60}
                          className="text-slate-200"
                        />

                      </div>

                    )}

                    <div className="absolute top-4 left-4 bg-white/90 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest">
                      {auction.category ||
                        "Auction"}
                    </div>

                    {participant && (

                      <div className="absolute top-4 right-4 bg-emerald-500 text-white px-3 py-2 rounded-xl text-[9px] font-black uppercase flex items-center gap-1">

                        <MessageSquare
                          size={11}
                        />

                        Participant

                      </div>

                    )}

                    <div className="absolute bottom-4 left-4 right-4 bg-slate-900/80 p-3 rounded-2xl flex justify-between items-center text-white">

                      <span className="text-[10px] font-black uppercase flex items-center gap-2">

                        <Clock
                          size={12}
                        />

                        {getTimeRemaining(
                          auction.endDate
                        )}

                      </span>

                      <ChevronRight
                        size={16}
                      />

                    </div>

                  </div>

                  <div className="px-2 pb-2 flex-1">

                    <h3 className="text-xl font-black text-slate-900 italic">
                      {auction.title}
                    </h3>

                    <p className="text-slate-500 text-xs line-clamp-2 mt-2">
                      {auction.description}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mt-5">

                      <div className="bg-indigo-50 rounded-2xl p-3">

                        <p className="text-[8px] font-black uppercase text-indigo-400">
                          Current Bid
                        </p>

                        <p className="text-lg font-black text-indigo-700">

                          $
                          {currentBid.toLocaleString()}

                        </p>

                      </div>

                      <div className="bg-emerald-50 rounded-2xl p-3">

                        <p className="text-[8px] font-black uppercase text-emerald-500">
                          My Bid
                        </p>

                        <p className="text-lg font-black text-emerald-700">

                          $
                          {Number(
                            auction.myBid ||
                              0
                          ).toLocaleString()}

                        </p>

                      </div>

                    </div>

                    <div className="flex items-center justify-between mt-4">

                      <div className="flex items-center gap-2 text-slate-400">

                        <Users
                          size={15}
                        />

                        <span className="text-xs font-bold">

                          {auction.totalParticipients ||
                            0}{" "}

                          participants

                        </span>

                      </div>

                    </div>

                    <div className="flex gap-3 mt-5 pt-5 border-t border-slate-50">

                      <button
                        onClick={(e) => {

                          e.stopPropagation();

                          openBidModal(
                            auction
                          );

                        }}
                        disabled={
                          !canBid(
                            auction
                          )
                        }
                        className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 ${
                          canBid(
                            auction
                          )
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >

                        <Gavel
                          size={15}
                        />

                        {canBid(
                          auction
                        )
                          ? "Place Bid"
                          : "Closed"}

                      </button>

                      {participant && (

                        <button
                          onClick={(e) => {

                            e.stopPropagation();

                            onOpenChat(
                              auction
                            );

                          }}
                          className="w-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center"
                        >

                          <MessageSquare
                            size={17}
                          />

                        </button>

                      )}

                      <button
                        onClick={(e) => {

                          e.stopPropagation();

                          setViewingAuction(
                            auction
                          );

                          onSelectAuction(
                            auction
                          );

                        }}
                        className="w-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-indigo-600 hover:text-white"
                      >

                        <ArrowRight
                          size={17}
                        />

                      </button>

                    </div>

                  </div>

                </div>

              );

            }
          )

        )}

      </div>

    </div>

  );
}