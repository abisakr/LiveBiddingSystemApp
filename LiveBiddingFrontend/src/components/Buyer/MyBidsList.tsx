import { useCallback, useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import {
  Gavel,
  Trophy,
  Clock,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Hammer,
  Info,
  TrendingUp,
  AlertTriangle,
  Package,
  Users,
  RefreshCw,
  Send,
  X,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "react-toastify";

const API_BASE_URL = "https://localhost:7095";
const HUB_URL = `${API_BASE_URL}/chatHub`;

/* ============================================================
   TYPES
============================================================ */

interface AuctionBid {
  auctionId: number;
  title: string;
  description: string;
  category: string;
  imageUrl: string | null;

  startingBid: number;
  myBid: number;
  highestBid: number;
  totalParticipients: number;

  startDate: string;
  endDate: string;

  isParticipant: boolean;
}

interface BidUpdate {
  auctionId: number;
  highestBid: number;
  participantCount: number;
}

/* ============================================================
   COMPONENT
============================================================ */

export default function MyBidsList() {
  const [bids, setBids] = useState<AuctionBid[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedAuction, setSelectedAuction] =
    useState<AuctionBid | null>(null);

  const [currentTime, setCurrentTime] = useState(Date.now());

  const [signalRConnected, setSignalRConnected] =
    useState(false);

  const [bidAmount, setBidAmount] = useState("");

  const [placingBid, setPlacingBid] = useState(false);

  const connectionRef =
    useRef<signalR.HubConnection | null>(null);

  const startingConnectionRef = useRef(false);

  /* ============================================================
     FETCH MY BIDS
  ============================================================ */

  const fetchMyBids = useCallback(async () => {
    const token = localStorage.getItem("token") || "";

    if (!token) {
      toast.error("Authentication token not found.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/api/Buyer/myAuctionBids`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "*/*",
          },
        }
      );

      if (!response.ok) {
        let message = "Failed to fetch your bids.";

        try {
          const errorJson = await response.json();

          message =
            errorJson?.message ||
            errorJson?.Message ||
            message;
        } catch {
          // Ignore JSON parse error
        }

        throw new Error(message);
      }

      const json = await response.json();

      console.log("MY BIDS API RESPONSE:", json);

      const apiData = json?.data ?? json?.Data ?? [];

      if (!Array.isArray(apiData)) {
        console.error("Invalid auction data:", json);
        setBids([]);
        return;
      }

      const normalizedBids: AuctionBid[] =
        apiData.map((auction: any) => ({
          auctionId: Number(
            auction.auctionId ??
              auction.AuctionId ??
              0
          ),

          title:
            auction.title ??
            auction.Title ??
            "Untitled Auction",

          description:
            auction.description ??
            auction.Description ??
            "",

          category:
            auction.category ??
            auction.Category ??
            "Uncategorized",

          imageUrl:
            auction.photo ??
            auction.Photo ??
            null,

          startingBid: Number(
            auction.startingBid ??
              auction.StartingBid ??
              0
          ),

          myBid: Number(
            auction.myBid ??
              auction.MyBid ??
              0
          ),

          highestBid: Number(
            auction.highestBid ??
              auction.HighestBid ??
              0
          ),

          totalParticipients: Number(
            auction.totalParticipients ??
              auction.TotalParticipients ??
              0
          ),

          startDate:
            auction.startDate ??
            auction.StartDate ??
            "",

          endDate:
            auction.endDate ??
            auction.EndDate ??
            "",

          isParticipant:
            auction.isParticipant ??
            auction.IsParticipant ??
            true,
        }));

      console.log(
        "NORMALIZED MY BIDS:",
        normalizedBids
      );

      setBids(normalizedBids);

      /*
       * If detail page is already open,
       * synchronize it with the fresh API data.
       */
      setSelectedAuction((current) => {
        if (!current) {
          return null;
        }

        const updated = normalizedBids.find(
          (x) =>
            x.auctionId === current.auctionId
        );

        return updated ?? current;
      });
    } catch (error) {
      console.error(
        "Fetch my bids error:",
        error
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to fetch your bids."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* ============================================================
     SIGNALR BID UPDATE

     Backend:

     await _chatHub.Clients.All.SendAsync(
         "BidUpdate",
         new
         {
             auctionId = auctionId,
             highestBid = bidUpdate,
             participantCount = participantCount
         }
     );
  ============================================================ */

  const handleBidUpdate = useCallback(
    (update: BidUpdate) => {
      console.log(
        "🔥 MY BIDS - BID UPDATE RECEIVED:",
        update
      );

      if (!update) {
        console.error(
          "Empty BidUpdate received."
        );
        return;
      }

      const auctionId = Number(
        (update as any).auctionId ??
          (update as any).AuctionId
      );

      const highestBid = Number(
        (update as any).highestBid ??
          (update as any).HighestBid
      );

      const participantCount = Number(
        (update as any).participantCount ??
          (update as any).ParticipantCount
      );

      if (
        !Number.isFinite(auctionId) ||
        !Number.isFinite(highestBid) ||
        !Number.isFinite(participantCount)
      ) {
        console.error(
          "❌ Invalid BidUpdate payload:",
          update
        );

        return;
      }

      /*
       * Update only the matching auction.
       */
      setBids((previousBids) =>
        previousBids.map((auction) => {
          if (
            auction.auctionId !== auctionId
          ) {
            return auction;
          }

          console.log(
            `⚡ Updating auction ${auctionId}`,
            {
              oldHighestBid:
                auction.highestBid,

              newHighestBid:
                highestBid,

              oldParticipants:
                auction.totalParticipients,

              newParticipants:
                participantCount,
            }
          );

          return {
            ...auction,

            highestBid,

            totalParticipients:
              participantCount,
          };
        })
      );

      /*
       * Update detail page if it is open.
       */
      setSelectedAuction((current) => {
        if (
          !current ||
          current.auctionId !== auctionId
        ) {
          return current;
        }

        return {
          ...current,
          highestBid,
          totalParticipients:
            participantCount,
        };
      });
    },
    []
  );

  /* ============================================================
     START SIGNALR
  ============================================================ */

  useEffect(() => {
    let cancelled = false;

    const startConnection = async () => {
      if (startingConnectionRef.current) {
        return;
      }

      if (connectionRef.current) {
        const state =
          connectionRef.current.state;

        if (
          state ===
            signalR.HubConnectionState.Connected ||
          state ===
            signalR.HubConnectionState.Connecting ||
          state ===
            signalR.HubConnectionState.Reconnecting
        ) {
          return;
        }
      }

      const token =
        localStorage.getItem("token") || "";

      if (!token) {
        console.error(
          "Cannot start SignalR: token not found."
        );

        return;
      }

      startingConnectionRef.current = true;

      if (connectionRef.current) {
        try {
          await connectionRef.current.stop();
        } catch {
          // Ignore
        }

        connectionRef.current = null;
      }

      const connection =
        new signalR.HubConnectionBuilder()
          .withUrl(HUB_URL, {
            accessTokenFactory: () =>
              localStorage.getItem("token") || "",

            /*
             * Your previous AuctionBrowser
             * uses WebSockets directly.
             */
            transport:
              signalR.HttpTransportType
                .WebSockets,

            skipNegotiation: true,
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
       * IMPORTANT:
       * Register the exact backend event name.
       */
      connection.on(
        "BidUpdate",
        handleBidUpdate
      );

      connection.onreconnecting(
        (error) => {
          console.warn(
            "⚠️ SignalR reconnecting...",
            error
          );

          if (!cancelled) {
            setSignalRConnected(false);
          }
        }
      );

      connection.onreconnected(
        (connectionId) => {
          console.log(
            "✅ SignalR reconnected:",
            connectionId
          );

          if (!cancelled) {
            setSignalRConnected(true);
          }

          /*
           * Synchronize with DB after reconnect.
           */
          fetchMyBids();
        }
      );

      connection.onclose((error) => {
        console.warn(
          "⚠️ SignalR connection closed.",
          error
        );

        if (!cancelled) {
          setSignalRConnected(false);
        }
      });

      try {
        await connection.start();

        if (cancelled) {
          await connection.stop();
          return;
        }

        console.log(
          "✅ MyBidsList SignalR connected:",
          connection.connectionId
        );

        setSignalRConnected(true);
      } catch (error) {
        console.error(
          "❌ MyBidsList SignalR connection failed:",
          error
        );

        if (!cancelled) {
          setSignalRConnected(false);
        }
      } finally {
        startingConnectionRef.current =
          false;
      }
    };

    startConnection();

    return () => {
      cancelled = true;

      const connection =
        connectionRef.current;

      if (connection) {
        connection.off(
          "BidUpdate",
          handleBidUpdate
        );

        connection
          .stop()
          .catch(() => {});

        connectionRef.current = null;
      }

      startingConnectionRef.current =
        false;
    };
  }, [handleBidUpdate, fetchMyBids]);

  /* ============================================================
     INITIAL API LOAD
  ============================================================ */

  useEffect(() => {
    fetchMyBids();
  }, [fetchMyBids]);

  /* ============================================================
     CLOCK
  ============================================================ */

  useEffect(() => {
    const timer =
      window.setInterval(() => {
        setCurrentTime(Date.now());
      }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  /* ============================================================
     HELPERS
  ============================================================ */

  const formatCurrency = (
    amount: number
  ) => {
    return `$${Number(
      amount || 0
    ).toLocaleString()}`;
  };

  const getDateTime = (
    value: string
  ) => {
    if (!value) {
      return 0;
    }

    const time =
      new Date(value).getTime();

    return Number.isFinite(time)
      ? time
      : 0;
  };

  const isEnded = (
    endDate: string
  ) => {
    const end = getDateTime(endDate);

    return end > 0 && end <= currentTime;
  };

  const hasStarted = (
    startDate: string
  ) => {
    const start =
      getDateTime(startDate);

    return start <= currentTime;
  };

  const canBid = (
    auction: AuctionBid
  ) => {
    return (
      hasStarted(auction.startDate) &&
      !isEnded(auction.endDate)
    );
  };

  const getMinimumBid = (
    auction: AuctionBid
  ) => {
    if (auction.highestBid > 0) {
      return auction.highestBid + 1;
    }

    return auction.startingBid;
  };

  const formatTimeRemaining = (
    endTime: string
  ) => {
    const end =
      getDateTime(endTime);

    if (!end) {
      return "Unknown";
    }

    const diff =
      end - currentTime;

    if (diff <= 0) {
      return "Ended";
    }

    const totalSeconds =
      Math.floor(diff / 1000);

    const days = Math.floor(
      totalSeconds / 86400
    );

    const hours = Math.floor(
      (totalSeconds % 86400) /
        3600
    );

    const minutes = Math.floor(
      (totalSeconds % 3600) /
        60
    );

    const seconds =
      totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    }

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }

    return `${minutes}m ${seconds}s`;
  };

  const getStatus = (
    auction: AuctionBid
  ) => {
    if (isEnded(auction.endDate)) {
      return "Ended";
    }

    if (!hasStarted(auction.startDate)) {
      return "Not Started";
    }

    if (
      auction.myBid >=
      auction.highestBid
    ) {
      return "Winning";
    }

    return "Outbid";
  };

  /* ============================================================
     PLACE / UPDATE BID
  ============================================================ */

  const handlePlaceBid = async () => {
    if (!selectedAuction) {
      return;
    }

    if (!canBid(selectedAuction)) {
      toast.error(
        isEnded(selectedAuction.endDate)
          ? "This auction has ended."
          : "This auction has not started yet."
      );

      return;
    }

    const amount =
      Number(bidAmount);

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      toast.error(
        "Please enter a valid bid amount."
      );

      return;
    }

    const minimumBid =
      getMinimumBid(selectedAuction);

    if (amount < minimumBid) {
      toast.error(
        `Minimum bid is ${formatCurrency(
          minimumBid
        )}.`
      );

      return;
    }

    const token =
      localStorage.getItem("token") || "";

    if (!token) {
      toast.error(
        "Authentication token not found."
      );

      return;
    }

    try {
      setPlacingBid(true);

      /*
       * SAME API AS AUCTIONBROWSER:
       *
       * POST
       * /api/Buyer/placeBid
       * ?Amount=...
       * &AuctionId=...
       */
      const response = await fetch(
        `${API_BASE_URL}/api/Buyer/placeBid?Amount=${encodeURIComponent(
          amount
        )}&AuctionId=${encodeURIComponent(
          selectedAuction.auctionId
        )}`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "*/*",
          },
        }
      );

      let json: any = null;

      try {
        json = await response.json();
      } catch {
        // Response may not contain JSON.
      }

      console.log(
        "PLACE BID RESPONSE:",
        json
      );

      if (!response.ok) {
        toast.error(
          json?.message ||
            json?.Message ||
            "Failed to place bid."
        );

        return;
      }

      /*
       * Update MY BID immediately.
       *
       * SignalR will update HighestBid
       * for everyone.
       */
      setBids((previous) =>
        previous.map((auction) => {
          if (
            auction.auctionId !==
            selectedAuction.auctionId
          ) {
            return auction;
          }

          return {
            ...auction,
            myBid: Math.max(
              auction.myBid,
              amount
            ),
          };
        })
      );

      setSelectedAuction((current) => {
        if (
          !current ||
          current.auctionId !==
            selectedAuction.auctionId
        ) {
          return current;
        }

        return {
          ...current,
          myBid: Math.max(
            current.myBid,
            amount
          ),
        };
      });

      setBidAmount("");

      toast.success(
        "Bid placed successfully!"
      );

      /*
       * SignalR normally updates HighestBid.
       * Refreshing afterward also makes sure
       * MyBid is exactly what the DB contains.
       */
      await fetchMyBids();
    } catch (error) {
      console.error(
        "Place bid error:",
        error
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to place bid."
      );
    } finally {
      setPlacingBid(false);
    }
  };

  /* ============================================================
     STAT CARD
  ============================================================ */

  const StatCard = ({
    icon,
    label,
    value,
    color,
  }: {
    icon: React.ReactNode;
    label: string;
    value: number | string;
    color: string;
  }) => (
    <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-100 flex items-start gap-4 hover:shadow-md transition-all">
      <div
        className={`p-3 sm:p-4 rounded-2xl ${color}`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-slate-400 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em]">
          {label}
        </p>

        <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
          {value}
        </p>
      </div>
    </div>
  );

  /* ============================================================
     DETAIL VIEW
  ============================================================ */

  if (selectedAuction) {
    const status =
      getStatus(selectedAuction);

    const winning =
      status === "Winning";

    const ended =
      status === "Ended";

    const notStarted =
      status === "Not Started";

    const minimumBid =
      getMinimumBid(selectedAuction);

    return (
      <div className="space-y-6 sm:space-y-8 animate-fadeIn pb-10">
        {/* BACK */}

        <button
          onClick={() => {
            setSelectedAuction(null);
            setBidAmount("");
          }}
          className="flex items-center gap-2 text-indigo-600 font-black uppercase text-xs tracking-widest hover:gap-4 transition-all"
        >
          <ArrowLeft size={18} />
          Back to My Bids
        </button>

        {/* MAIN CARD */}

        <div className="bg-white rounded-[2rem] sm:rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm">
          {/* HEADER */}

          <div className="h-32 sm:h-40 bg-slate-900 relative">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(circle, white 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />

            <div className="absolute top-5 right-5">
              <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-white/10 backdrop-blur border border-white/10">
                {signalRConnected ? (
                  <Wifi
                    size={13}
                    className="text-emerald-400"
                  />
                ) : (
                  <WifiOff
                    size={13}
                    className="text-red-400"
                  />
                )}

                <span className="text-white text-[8px] sm:text-[9px] font-black uppercase tracking-widest">
                  {signalRConnected
                    ? "Live"
                    : "Offline"}
                </span>
              </div>
            </div>
          </div>

          <div className="px-5 sm:px-10 pb-8 sm:pb-10">
            {/* TITLE */}

            <div className="relative -mt-12 sm:-mt-16 flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-8 mb-8 sm:mb-10">
              <div className="w-28 h-28 sm:w-40 sm:h-40 bg-white p-2 rounded-[1.8rem] sm:rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden flex-shrink-0">
                {selectedAuction.imageUrl ? (
                  <img
                    src={`${API_BASE_URL}${selectedAuction.imageUrl}`}
                    className="w-full h-full object-cover rounded-[1.4rem] sm:rounded-[2rem]"
                    alt={
                      selectedAuction.title
                    }
                  />
                ) : (
                  <div className="w-full h-full bg-slate-50 flex items-center justify-center text-slate-200">
                    <Hammer
                      size={40}
                    />
                  </div>
                )}
              </div>

              <div className="mb-1 sm:mb-4 min-w-0">
                <span className="bg-indigo-50 text-indigo-600 text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-widest border border-indigo-100">
                  {selectedAuction.category}
                </span>

                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tighter mt-2 italic break-words">
                  {selectedAuction.title}
                </h2>
              </div>
            </div>

            {/* CONTENT */}

            <div className="grid lg:grid-cols-2 gap-6 sm:gap-10">
              {/* LEFT */}

              <div className="space-y-5 sm:space-y-6">
                {/* DESCRIPTION */}

                <div className="p-6 sm:p-8 bg-slate-50 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <Info size={16} />
                    Item Description
                  </h4>

                  <p className="text-slate-600 leading-relaxed font-medium">
                    {selectedAuction.description ||
                      "No detailed description provided for this item."}
                  </p>
                </div>

                {/* PRICE */}

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="p-5 sm:p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
                    <p className="text-[9px] font-black text-emerald-600 uppercase mb-1">
                      Your Highest Bid
                    </p>

                    <p className="text-xl sm:text-2xl font-black text-emerald-700">
                      {formatCurrency(
                        selectedAuction.myBid
                      )}
                    </p>
                  </div>

                  <div className="p-5 sm:p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                    <p className="text-[9px] font-black text-indigo-600 uppercase mb-1">
                      Current Highest
                    </p>

                    <p className="text-xl sm:text-2xl font-black text-indigo-700">
                      {formatCurrency(
                        selectedAuction.highestBid
                      )}
                    </p>
                  </div>
                </div>

                {/* PARTICIPANTS */}

                <div className="p-5 sm:p-6 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Users
                      size={20}
                      className="text-slate-400"
                    />

                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                      Participants
                    </span>
                  </div>

                  <span className="text-xl font-black text-slate-900">
                    {
                      selectedAuction.totalParticipients
                    }
                  </span>
                </div>
              </div>

              {/* RIGHT */}

              <div className="space-y-5 sm:space-y-6">
                {/* STATUS */}

                <div
                  className={`p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border flex flex-col items-center justify-center text-center space-y-4 ${
                    ended
                      ? "bg-slate-100 border-slate-200"
                      : winning
                      ? "bg-emerald-600 text-white border-emerald-500 shadow-xl shadow-emerald-100"
                      : "bg-white border-slate-100"
                  }`}
                >
                  {ended ? (
                    <Package
                      size={45}
                      className="text-slate-400"
                    />
                  ) : winning ? (
                    <Trophy
                      size={45}
                    />
                  ) : notStarted ? (
                    <Clock
                      size={45}
                      className="text-indigo-500"
                    />
                  ) : (
                    <AlertTriangle
                      size={45}
                      className="text-amber-500"
                    />
                  )}

                  <div>
                    <h3 className="text-lg sm:text-xl font-black uppercase tracking-widest">
                      {ended
                        ? "Auction Ended"
                        : notStarted
                        ? "Not Started"
                        : winning
                        ? "You Are Winning!"
                        : "You've Been Outbid"}
                    </h3>

                    <p
                      className={`text-sm font-medium mt-2 ${
                        ended
                          ? "text-slate-400"
                          : winning
                          ? "text-emerald-100"
                          : "text-slate-400"
                      }`}
                    >
                      {ended
                        ? "This auction has finished."
                        : notStarted
                        ? "Bidding has not started yet."
                        : winning
                        ? "Your bid is currently the highest."
                        : "Another participant currently has a higher bid."}
                    </p>
                  </div>
                </div>

                {/* TIMER */}

                <div className="p-6 sm:p-8 bg-slate-50 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Clock
                        className="text-slate-400"
                        size={20}
                      />

                      <span className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">
                        Ending In
                      </span>
                    </div>

                    <span
                      className={`text-lg sm:text-xl font-black text-right ${
                        ended
                          ? "text-red-500"
                          : "text-slate-900"
                      }`}
                    >
                      {formatTimeRemaining(
                        selectedAuction.endDate
                      )}
                    </span>
                  </div>
                </div>

                {/* BID SECTION */}

                <div className="p-6 sm:p-8 bg-indigo-50 rounded-[2rem] sm:rounded-[2.5rem] border border-indigo-100">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">
                        Place / Update Bid
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        Minimum bid:{" "}
                        <span className="font-black text-slate-900">
                          {formatCurrency(
                            minimumBid
                          )}
                        </span>
                      </p>
                    </div>

                    <Gavel
                      size={22}
                      className="text-indigo-500"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="number"
                      min={minimumBid}
                      step="1"
                      value={bidAmount}
                      disabled={
                        ended ||
                        notStarted ||
                        placingBid
                      }
                      onChange={(e) =>
                        setBidAmount(
                          e.target.value
                        )
                      }
                      placeholder={String(
                        minimumBid
                      )}
                      className="w-full sm:flex-1 px-5 py-4 bg-white border border-indigo-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
                    />

                    <button
                      type="button"
                      onClick={
                        handlePlaceBid
                      }
                      disabled={
                        ended ||
                        notStarted ||
                        placingBid
                      }
                      className="w-full sm:w-auto px-6 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-900 transition-all disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {placingBid ? (
                        <>
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                          Placing
                        </>
                      ) : ended ? (
                        <>
                          <X
                            size={16}
                          />
                          Ended
                        </>
                      ) : (
                        <>
                          <Send
                            size={16}
                          />
                          Bid
                        </>
                      )}
                    </button>
                  </div>

                  {ended && (
                    <p className="text-red-500 text-[10px] font-black uppercase tracking-widest mt-3">
                      Bidding is disabled because
                      this auction has ended.
                    </p>
                  )}

                  {notStarted && (
                    <p className="text-amber-600 text-[10px] font-black uppercase tracking-widest mt-3">
                      Bidding is disabled until
                      the auction starts.
                    </p>
                  )}
                </div>

                {/* STARTING BID ONLY */}

                <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Starting Bid
                  </p>

                  <p className="text-lg font-black text-slate-900 mt-1">
                    {formatCurrency(
                      selectedAuction.startingBid
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================
     STATISTICS
  ============================================================ */

  const winningCount =
    bids.filter(
      (bid) =>
        !isEnded(bid.endDate) &&
        bid.myBid >= bid.highestBid
    ).length;

  const outbidCount =
    bids.filter(
      (bid) =>
        !isEnded(bid.endDate) &&
        hasStarted(bid.startDate) &&
        bid.myBid < bid.highestBid
    ).length;

  const completedCount =
    bids.filter((bid) =>
      isEnded(bid.endDate)
    ).length;

  /* ============================================================
     MAIN LIST
  ============================================================ */

  return (
    <div className="space-y-6 sm:space-y-10 animate-fadeIn">
      {/* STATS */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatCard
          icon={
            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600" />
          }
          label="My Auctions"
          value={bids.length}
          color="bg-indigo-50"
        />

        <StatCard
          icon={
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
          }
          label="Winning"
          value={winningCount}
          color="bg-emerald-50"
        />

        <StatCard
          icon={
            <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" />
          }
          label="Outbid"
          value={outbidCount}
          color="bg-amber-50"
        />

        <StatCard
          icon={
            <Package className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600" />
          }
          label="Completed"
          value={completedCount}
          color="bg-slate-50"
        />
      </div>

      {/* BIDDING ACTIVITY */}

      <div className="bg-white rounded-[2rem] sm:rounded-[3rem] p-4 sm:p-6 lg:p-10 shadow-sm border border-slate-100">
        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tighter italic flex items-center gap-3">
              <Gavel className="text-indigo-600 flex-shrink-0" />
              My Bidding Activity
            </h3>

            <div className="flex items-center gap-2 mt-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  signalRConnected
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-red-500"
                }`}
              />

              <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-slate-400">
                {signalRConnected
                  ? "Live market connected"
                  : "Live market disconnected"}
              </span>
            </div>
          </div>

          <button
            onClick={fetchMyBids}
            disabled={loading}
            title="Refresh"
            className="self-end sm:self-auto p-3 hover:bg-slate-50 rounded-xl transition-all text-slate-400 hover:text-indigo-600"
          >
            <RefreshCw
              className={`w-5 h-5 ${
                loading
                  ? "animate-spin"
                  : ""
              }`}
            />
          </button>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="flex flex-col items-center py-20">
            <Loader2
              className="animate-spin text-indigo-600"
              size={40}
            />

            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] mt-4">
              Syncing Live Market...
            </p>
          </div>
        ) : bids.length === 0 ? (
          /* EMPTY */

          <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
            <Hammer
              size={48}
              className="mx-auto text-slate-200 mb-4"
            />

            <p className="text-slate-400 font-black uppercase text-xs tracking-widest">
              You haven't placed any bids yet.
            </p>

            <button className="mt-6 px-8 py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">
              Browse Marketplace
            </button>
          </div>
        ) : (
          /* LIST */

          <div className="grid gap-4 sm:gap-6">
            {bids.map((bid) => {
              const ended =
                isEnded(bid.endDate);

              const notStarted =
                !hasStarted(
                  bid.startDate
                );

              const winning =
                !ended &&
                !notStarted &&
                bid.myBid >=
                  bid.highestBid;

              return (
                <div
                  key={bid.auctionId}
                  onClick={() =>
                    setSelectedAuction(
                      bid
                    )
                  }
                  className="group bg-white p-4 sm:p-6 rounded-[1.8rem] sm:rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer"
                >
                  <div className="flex flex-col xl:flex-row xl:items-center gap-5 xl:gap-8">
                    {/* ITEM */}

                    <div className="flex items-center gap-4 sm:gap-6 flex-1 min-w-0">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-100 flex-shrink-0">
                        {bid.imageUrl ? (
                          <img
                            src={`${API_BASE_URL}${bid.imageUrl}`}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            alt={
                              bid.title
                            }
                          />
                        ) : (
                          <Hammer className="w-full h-full p-5 sm:p-6 text-slate-200" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <span className="text-[8px] sm:text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md">
                          {bid.category}
                        </span>

                        <h4 className="font-black text-slate-900 text-base sm:text-xl leading-tight mt-1 group-hover:text-indigo-600 transition-colors italic truncate">
                          {bid.title}
                        </h4>

                        <p
                          className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-widest mt-1 flex items-center gap-1 ${
                            ended
                              ? "text-red-500"
                              : notStarted
                              ? "text-indigo-500"
                              : "text-slate-400"
                          }`}
                        >
                          <Clock
                            size={12}
                          />

                          {ended
                            ? "Ended"
                            : notStarted
                            ? "Not Started"
                            : formatTimeRemaining(
                                bid.endDate
                              )}
                        </p>
                      </div>
                    </div>

                    {/* DATA */}

                    <div className="grid grid-cols-3 gap-3 sm:gap-8 xl:flex-shrink-0">
                      {/* MY BID */}

                      <div className="text-center">
                        <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          My Bid
                        </p>

                        <p className="text-base sm:text-xl font-black text-slate-900">
                          {formatCurrency(
                            bid.myBid
                          )}
                        </p>
                      </div>

                      {/* HIGH BID */}

                      <div className="text-center">
                        <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          High Bid
                        </p>

                        <p
                          className={`text-base sm:text-xl font-black ${
                            winning
                              ? "text-emerald-600"
                              : "text-amber-500"
                          }`}
                        >
                          {formatCurrency(
                            bid.highestBid
                          )}
                        </p>
                      </div>

                      {/* PARTICIPANTS */}

                      <div className="text-center">
                        <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          Participants
                        </p>

                        <p className="text-base sm:text-xl font-black text-slate-900 flex items-center justify-center gap-1">
                          <Users
                            size={14}
                          />

                          {
                            bid.totalParticipients
                          }
                        </p>
                      </div>
                    </div>

                    {/* STATUS */}

                    <div className="flex items-center justify-between xl:justify-end gap-3">
                      <div
                        className={`px-4 sm:px-5 py-2 rounded-2xl border font-black text-[9px] sm:text-[10px] uppercase tracking-widest flex items-center gap-2 ${
                          ended
                            ? "bg-slate-50 text-slate-500 border-slate-200"
                            : notStarted
                            ? "bg-indigo-50 text-indigo-500 border-indigo-100"
                            : winning
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : "bg-amber-50 text-amber-600 border-amber-100"
                        }`}
                      >
                        {ended ? (
                          <Package
                            size={14}
                          />
                        ) : notStarted ? (
                          <Clock
                            size={14}
                          />
                        ) : winning ? (
                          <Trophy
                            size={14}
                          />
                        ) : (
                          <AlertTriangle
                            size={14}
                          />
                        )}

                        {ended
                          ? "Ended"
                          : notStarted
                          ? "Not Started"
                          : winning
                          ? "Winning"
                          : "Outbid"}
                      </div>

                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                        <ArrowRight
                          size={20}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}