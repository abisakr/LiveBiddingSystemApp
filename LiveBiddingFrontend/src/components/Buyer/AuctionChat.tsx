import {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  ArrowLeft,
  Send,
  Loader2,
  MessageSquare,
  User,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../../context/AuthContext";

const API_BASE_URL = "https://localhost:7095";

// =========================================================
// INTERFACES
// =========================================================

interface Auction {
  id?: number;
  auctionId?: number;

  title: string;
  description: string;

  photo?: string | null;
  category?: string;

  startDate: string;
  endDate: string;

  startingBid: number;

  isParticipant?: boolean;
  isParticipent?: boolean;
}

interface ChatMessage {
  id?: number;

  content: string;

  userName?: string;

  sentTime?: string;

  userId?: string;

  isMine?: boolean;
}

interface AuctionChatProps {
  auction: Auction;
  onBack: () => void;
}

// =========================================================
// COMPONENT
// =========================================================

export default function AuctionChat({
  auction,
  onBack,
}: AuctionChatProps) {
  const { token, user } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);

  const [sending, setSending] = useState(false);

  // =========================================================
  // CURRENT USER ID
  // =========================================================

  const currentUserId = user?.id;

  // =========================================================
  // AUCTION ID
  // =========================================================

  const auctionId = auction.auctionId ?? auction.id;

  // =========================================================
  // GET ALL CHAT MESSAGES
  // =========================================================

  const fetchMessages = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    if (!auctionId) {
      toast.error("Auction ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // IMPORTANT:
      // Backend endpoint is:
      // GET /api/Chat/getAllChatsByRoomId?auctionId=7

      const response = await fetch(
        `${API_BASE_URL}/api/Chat/getAllChatsByRoomId?auctionId=${auctionId}`,
        {
          method: "GET",

          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "*/*",
          },
        }
      );

      const text = await response.text();

      let result: any = {};

      try {
        result = text ? JSON.parse(text) : {};
      } catch {
        result = {};
      }

      console.log("Get chats response:", result);

      // =====================================================
      // HTTP ERROR
      // =====================================================

      if (!response.ok) {
        console.error(
          "Get chats API error:",
          response.status,
          text
        );

        toast.error(
          result?.message ??
            result?.Message ??
            "Failed to load messages"
        );

        setMessages([]);

        return;
      }

      // =====================================================
      // GET DATA
      // =====================================================

      const data =
        result?.data ??
        result?.Data ??
        (Array.isArray(result) ? result : []);

      if (!Array.isArray(data)) {
        console.error(
          "Unexpected chat response:",
          result
        );

        setMessages([]);

        return;
      }

      // =====================================================
      // MAP BACKEND DATA
      // =====================================================

      const mappedMessages: ChatMessage[] =
        data.map(
          (
            item: any,
            index: number
          ) => {
            const itemUserId =
              item.userId ??
              item.UserId;

            return {
              id:
                item.id ??
                item.Id ??
                index,

              content:
                item.content ??
                item.Content ??
                "",

              userName:
                item.userName ??
                item.UserName ??
                "User",

              sentTime:
                item.sentTime ??
                item.SentTime,

              userId: itemUserId,

              isMine:
                itemUserId ===
                currentUserId,
            };
          }
        );

      console.log(
        "Mapped messages:",
        mappedMessages
      );

      setMessages(mappedMessages);
    } catch (error) {
      console.error(
        "Chat loading error:",
        error
      );

      toast.error(
        "Unable to load chat"
      );

      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [
    auctionId,
    token,
    currentUserId,
  ]);

  // =========================================================
  // LOAD CHAT WHEN COMPONENT OPENS
  // =========================================================

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // =========================================================
  // SEND MESSAGE
  // =========================================================

  const sendMessage = async () => {
    if (!message.trim()) {
      return;
    }

    if (!token) {
      toast.error(
        "Please login again."
      );

      return;
    }

    if (!auctionId) {
      toast.error(
        "Auction ID is missing."
      );

      return;
    }

    try {
      setSending(true);

      const response = await fetch(
        `${API_BASE_URL}/api/Chat/createChat?auctionId=${auctionId}`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${token}`,

            "Content-Type":
              "application/json",

            Accept: "*/*",
          },

          body: JSON.stringify({
            content:
              message.trim(),
          }),
        }
      );

      const text =
        await response.text();

      let result: any = {};

      try {
        result = text
          ? JSON.parse(text)
          : {};
      } catch {
        result = {};
      }

     

      // =====================================================
      // HTTP ERROR
      // =====================================================

      if (!response.ok) {
        toast.error(
          result?.message ??
            result?.Message ??
            "Failed to send message"
        );

        return;
      }

      // =====================================================
      // API SUCCESS CHECK
      // =====================================================

      const success =
        result?.success ??
        result?.Success;

      if (success === false) {
        toast.error(
          result?.message ??
            result?.Message ??
            "Failed to send message"
        );

        return;
      }

      // =====================================================
      // CLEAR INPUT
      // =====================================================

      setMessage("");

      // =====================================================
      // RELOAD CHAT
      // =====================================================

      await fetchMessages();

     
    } catch (error) {
      console.error(
        "Send message error:",
        error
      );

      toast.error(
        "Failed to send message"
      );
    } finally {
      setSending(false);
    }
  };

  // =========================================================
  // ENTER KEY
  // =========================================================

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();

      sendMessage();
    }
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (
    date?: string
  ) => {
    if (!date) {
      return "";
    }

    const parsedDate =
      new Date(date);

    if (
      isNaN(
        parsedDate.getTime()
      )
    ) {
      return "";
    }

    return parsedDate.toLocaleString(
      "en-US",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="h-full min-h-[650px] bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="p-6 border-b border-slate-100 flex items-center justify-between">

        <div className="flex items-center gap-4">

          <button
            onClick={onBack}
            className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-indigo-600 hover:text-white transition-all"
          >
            <ArrowLeft size={20} />
          </button>

          <div>

            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600">
              Auction Chat
            </p>

            <h2 className="text-xl font-black text-slate-900">
              {auction.title}
            </h2>

          </div>

        </div>

        <div className="hidden md:flex items-center gap-3">

          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <MessageSquare size={18} />
          </div>

          <div>

            <p className="text-[9px] font-black uppercase text-slate-400">
              Starting Bid
            </p>

            <p className="font-black text-slate-900">
              $
              {Number(
                auction.startingBid
              ).toLocaleString()}
            </p>

          </div>

        </div>

      </div>

      {/* =====================================================
          AUCTION INFO
      ===================================================== */}

      <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">

        <div className="flex items-center gap-4">

          {/* IMAGE */}

          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-white border border-slate-100 flex-shrink-0">

            {auction.photo ? (

              <img
                src={`${API_BASE_URL}${auction.photo}`}
                alt={auction.title}
                className="w-full h-full object-cover"
              />

            ) : (

              <div className="w-full h-full flex items-center justify-center text-slate-300">

                <MessageSquare
                  size={20}
                />

              </div>

            )}

          </div>

          {/* DETAILS */}

          <div className="flex-1">

            <p className="text-xs font-black text-slate-900">
              {auction.title}
            </p>

            <p className="text-[10px] text-slate-400 font-bold mt-1">
              Chat with bidders of this auction
            </p>

          </div>

          {/* PARTICIPANT */}

          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 text-[9px] font-black uppercase">
            Participant
          </span>

        </div>

      </div>

      {/* =====================================================
          MESSAGES
      ===================================================== */}

      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40">

        {/* LOADING */}

        {loading ? (

          <div className="h-full flex flex-col items-center justify-center">

            <Loader2
              className="animate-spin text-indigo-600"
              size={40}
            />

            <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
              Loading messages...
            </p>

          </div>

        ) : messages.length === 0 ? (

          /* NO MESSAGES */

          <div className="h-full flex flex-col items-center justify-center text-center">

            <div className="w-20 h-20 rounded-[2rem] bg-indigo-50 flex items-center justify-center text-indigo-300 mb-5">

              <MessageSquare
                size={32}
              />

            </div>

            <h3 className="font-black text-slate-700">
              No messages yet
            </h3>

            <p className="text-xs text-slate-400 mt-2">
              Start the conversation
              about this auction.
            </p>

          </div>

        ) : (

          /* =================================================
             MESSAGE LIST
             ================================================= */

          messages.map(
            (
              msg,
              index
            ) => {

              const mine =
                msg.userId ===
                currentUserId;

              return (

                <div
                  key={
                    msg.id ??
                    index
                  }
                  className={`flex ${
                    mine
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  <div
                    className={`max-w-[75%] ${
                      mine
                        ? "items-end"
                        : "items-start"
                    } flex flex-col`}
                  >

                    {/* USER NAME */}

                    {!mine && (

                      <div className="flex items-center gap-2 mb-1 ml-2">

                        <div className="w-6 h-6 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500">

                          <User
                            size={12}
                          />

                        </div>

                        <span className="text-[9px] font-black uppercase text-slate-400">

                          {msg.userName ||
                            "User"}

                        </span>

                      </div>

                    )}

                    {/* MESSAGE */}

                    <div
                      className={`px-5 py-3 rounded-[1.5rem] ${
                        mine
                          ? "bg-indigo-600 text-white rounded-br-md"
                          : "bg-white text-slate-700 border border-slate-100 rounded-bl-md"
                      }`}
                    >

                      <p className="text-sm font-medium leading-relaxed break-words">

                        {msg.content}

                      </p>

                    </div>

                    {/* TIME */}

                    {msg.sentTime && (

                      <span className="text-[8px] text-slate-400 font-bold mt-1 px-2">

                        {formatDate(
                          msg.sentTime
                        )}

                      </span>

                    )}

                  </div>

                </div>

              );
            }
          )

        )}

      </div>

      {/* =====================================================
          MESSAGE INPUT
      ===================================================== */}

      <div className="p-5 border-t border-slate-100 bg-white">

        <div className="flex gap-3">

          <input
            type="text"
            value={message}
            onChange={(e) =>
              setMessage(
                e.target.value
              )
            }
            onKeyDown={
              handleKeyDown
            }
            placeholder="Type your message..."
            className="flex-1 px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-medium text-sm focus:border-indigo-500 focus:bg-white transition-all"
            disabled={sending}
          />

          <button
            onClick={
              sendMessage
            }
            disabled={
              sending ||
              !message.trim()
            }
            className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all disabled:bg-slate-200 disabled:text-slate-400"
          >

            {sending ? (

              <Loader2
                size={20}
                className="animate-spin"
              />

            ) : (

              <Send size={20} />

            )}

          </button>

        </div>

      </div>

    </div>
  );
}