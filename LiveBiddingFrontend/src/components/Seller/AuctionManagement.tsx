import React, {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  Plus,
  Edit2,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  Calendar,
  Gavel,
  ChevronDown,
  DollarSign,
  ArrowLeft,
  User,
  Trophy,
  Clock,
  FileText,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";

const API_BASE_URL = "https://localhost:7095";

/* =========================================================
   TYPES
========================================================= */

interface Auction {
  id: number;

  title: string;
  description: string;

  startDate: string;
  endDate: string;

  isClosed: boolean;

  auctionItemId: number;

  startingBid: number;

  highestBid?: number | null;

  highestBidUserName?: string | null;

  highestBidUsername?: string | null;

  auctionItem?: {
    id: number;
    name: string;
    photo?: string | null;
    description?: string;
  };
}

interface AuctionItem {
  id?: number;
  auctionId?: number;

  name: string;

  description?: string;

  photo?: string | null;

  status?: string;
}

interface AuctionFormData {
  title: string;
  description: string;

  startDate: string;
  endDate: string;

  auctionItemId: number;

  isClosed: boolean;

  startingBid: number;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function AuctionManagement() {
  const { token } = useAuth();

  /* =========================================================
     LIST STATE
  ========================================================= */

  const [auctions, setAuctions] = useState<Auction[]>([]);

  const [auctionItems, setAuctionItems] = useState<
    AuctionItem[]
  >([]);

  const [loading, setLoading] = useState(true);

  /* =========================================================
     DETAILS STATE
  ========================================================= */

  const [selectedAuction, setSelectedAuction] =
    useState<Auction | null>(null);

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  /* =========================================================
     MODAL STATE
  ========================================================= */

  const [showModal, setShowModal] =
    useState(false);

  const [isEditing, setIsEditing] =
    useState(false);

  const [currentId, setCurrentId] =
    useState<number>(0);

  const [submitting, setSubmitting] =
    useState(false);

  /* =========================================================
     FORM
  ========================================================= */

  const [formData, setFormData] =
    useState<AuctionFormData>({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      auctionItemId: 0,
      isClosed: false,
      startingBid: 0,
    });

  /* =========================================================
     GET MY AUCTIONS
  ========================================================= */

  const fetchMyAuctions = useCallback(
    async () => {
      if (!token) return;

      try {
        setLoading(true);

        const response = await fetch(
          `${API_BASE_URL}/api/SellerAuction/getMyAuctions`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              accept: "*/*",
            },
          }
        );

        if (response.status === 401) {
          toast.error(
            "Unauthorized. Please login again."
          );
          return;
        }

        if (response.status === 403) {
          toast.error(
            "You are not authorized as a Seller."
          );
          return;
        }

        const result = await response.json();

        const dataArray =
          result.data ||
          result.Data ||
          [];

        if (
          result.success ||
          result.Success
        ) {
          setAuctions(dataArray);
        } else {
          toast.error(
            result.message ||
              result.Message ||
              "Failed to load auctions"
          );
        }
      } catch (error) {
        console.error(error);

        toast.error(
          "Failed to load auctions."
        );
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  /* =========================================================
     GET MY AUCTION ITEMS
  ========================================================= */

  const fetchAuctionItems = useCallback(
    async () => {
      if (!token) return;

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/SellerAuction/getmyAuctionItems`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              accept: "*/*",
            },
          }
        );

        if (response.status === 401) {
          toast.error(
            "Unauthorized. Please login again."
          );
          return;
        }

        if (response.status === 403) {
          toast.error(
            "You are not authorized as a Seller."
          );
          return;
        }

        const result = await response.json();

        if (
          result.success ||
          result.Success
        ) {
          const dataArray =
            result.data ||
            result.Data ||
            [];

          setAuctionItems(dataArray);
        } else {
          toast.error(
            result.message ||
              result.Message ||
              "Failed to load auction items"
          );
        }
      } catch (error) {
        console.error(error);

        toast.error(
          "Failed to load auction items."
        );
      }
    },
    [token]
  );

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    if (!token) return;

    fetchMyAuctions();
    fetchAuctionItems();
  }, [
    token,
    fetchMyAuctions,
    fetchAuctionItems,
  ]);

  /* =========================================================
     GET AUCTION BY ID
  ========================================================= */

  const fetchAuctionById = async (
    id: number
  ) => {
    if (!token) return null;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/SellerAuction/getAuctionById/${id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            accept: "*/*",
          },
        }
      );

      const result =
        await response.json();

      console.log(
        "Auction details response:",
        result
      );

      if (
        response.ok &&
        (result.success ||
          result.Success)
      ) {
        return (
          result.data ||
          result.Data
        );
      }

      toast.error(
        result.message ||
          result.Message ||
          "Auction not found"
      );

      return null;
    } catch (error) {
      console.error(error);

      toast.error(
        "Failed to load auction"
      );

      return null;
    }
  };

  /* =========================================================
     OPEN DETAILS
  ========================================================= */

  const openAuctionDetails = async (
    auction: Auction
  ) => {
    setSelectedAuction(auction);

    setDetailsLoading(true);

    const latestAuction =
      await fetchAuctionById(
        auction.id
      );

    if (latestAuction) {
      setSelectedAuction(
        latestAuction
      );
    }

    setDetailsLoading(false);
  };

  /* =========================================================
     BACK TO LIST
  ========================================================= */

  const closeDetails = () => {
    setSelectedAuction(null);
  };

  /* =========================================================
     FORMAT DATE
  ========================================================= */

  const formatDateForInput = (
    dateString: string
  ) => {
    if (!dateString) return "";

    const date =
      new Date(dateString);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "";
    }

    const year =
      date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      date.getDate()
    ).padStart(2, "0");

    const hours = String(
      date.getHours()
    ).padStart(2, "0");

    const minutes = String(
      date.getMinutes()
    ).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const formatDisplayDate = (
    dateString?: string
  ) => {
    if (!dateString) return "-";

    const date =
      new Date(dateString);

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
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  /* =========================================================
     GET AUCTION ITEM
  ========================================================= */

  const getAuctionItem = (
    auctionItemId: number
  ) => {
    return auctionItems.find(
      (item) =>
        item.id === auctionItemId ||
        item.auctionId === auctionItemId
    );
  };

  /* =========================================================
     GET HIGHEST BID
  ========================================================= */

  const getHighestBid = (
    auction: Auction
  ) => {
    const bid =
      auction.highestBid;

    if (
      bid === null ||
      bid === undefined
    ) {
      return 0;
    }

    return Number(bid);
  };

  /* =========================================================
     GET HIGHEST BIDDER
  ========================================================= */

  const getHighestBidder = (
    auction: Auction
  ) => {
    return (
      auction.highestBidUserName ||
      auction.highestBidUsername ||
      "No bids yet"
    );
  };

  /* =========================================================
     HANDLE SUBMIT
  ========================================================= */

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error(
        "Please enter auction title"
      );
      return;
    }

    if (
      !formData.description.trim()
    ) {
      toast.error(
        "Please enter description"
      );
      return;
    }

    if (
      formData.auctionItemId === 0
    ) {
      toast.error(
        "Please select an auction item"
      );
      return;
    }

    if (
      !formData.startDate ||
      !formData.endDate
    ) {
      toast.error(
        "Please select start and end date"
      );
      return;
    }

    if (
      formData.startingBid <= 0
    ) {
      toast.error(
        "Starting bid must be greater than 0"
      );
      return;
    }

    const start =
      new Date(
        formData.startDate
      );

    const end =
      new Date(
        formData.endDate
      );

    if (
      Number.isNaN(
        start.getTime()
      ) ||
      Number.isNaN(
        end.getTime()
      )
    ) {
      toast.error(
        "Invalid date"
      );
      return;
    }

    if (end <= start) {
      toast.error(
        "End date must be after start date"
      );
      return;
    }

    setSubmitting(true);

    try {
      const body = {
        id: isEditing
          ? currentId
          : null,

        title:
          formData.title,

        description:
          formData.description,

        startDate:
          start.toISOString(),

        endDate:
          end.toISOString(),

        isClosed:
          formData.isClosed,

        auctionItemId:
          formData.auctionItemId,

        startingBid:
          Number(
            formData.startingBid
          ),
      };

      console.log(
        "Auction request:",
        body
      );

      const response =
        await fetch(
          `${API_BASE_URL}/api/SellerAuction/createEditAuction`,
          {
            method: "POST",

            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type":
                "application/json",
              accept: "*/*",
            },

            body:
              JSON.stringify(
                body
              ),
          }
        );

      const result =
        await response.json();

      if (
        response.ok &&
        (result.success ||
          result.Success)
      ) {
        toast.success(
          isEditing
            ? "Auction updated successfully"
            : "Auction created successfully"
        );

        closeModal();

        await fetchMyAuctions();
      } else {
        toast.error(
          result.message ||
            result.Message ||
            "Auction operation failed"
        );
      }
    } catch (error) {
      console.error(error);

      toast.error(
        "Network error."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (
    id: number
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this auction?"
      );

    if (!confirmed) return;

    try {
      const response =
        await fetch(
          `${API_BASE_URL}/api/SellerAuction/deleteAuction/${id}`,
          {
            method: "DELETE",

            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

      const result =
        await response.json();

      if (
        response.ok &&
        (result.success ||
          result.Success)
      ) {
        toast.success(
          "Auction deleted successfully"
        );

        if (
          selectedAuction?.id ===
          id
        ) {
          setSelectedAuction(
            null
          );
        }

        await fetchMyAuctions();
      } else {
        toast.error(
          result.message ||
            result.Message ||
            "Delete failed"
        );
      }
    } catch (error) {
      console.error(error);

      toast.error(
        "Delete failed"
      );
    }
  };

  /* =========================================================
     RESET FORM
  ========================================================= */

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      auctionItemId:
        auctionItems[0]?.id ||
        auctionItems[0]?.auctionId ||
        0,
      isClosed: false,
      startingBid: 0,
    });

    setCurrentId(0);

    setIsEditing(false);
  };

  /* =========================================================
     CREATE MODAL
  ========================================================= */

  const openCreateModal = () => {
    resetForm();

    setShowModal(true);
  };

  /* =========================================================
     EDIT MODAL
  ========================================================= */

  const openEditModal = async (
    auction: Auction
  ) => {
    setIsEditing(true);

    setCurrentId(
      auction.id
    );

    setShowModal(true);

    setFormData({
      title:
        auction.title,

      description:
        auction.description,

      startDate:
        formatDateForInput(
          auction.startDate
        ),

      endDate:
        formatDateForInput(
          auction.endDate
        ),

      auctionItemId:
        auction.auctionItemId,

      isClosed:
        auction.isClosed,

      startingBid:
        Number(
          auction.startingBid ||
            0
        ),
    });

    const latestAuction =
      await fetchAuctionById(
        auction.id
      );

    if (latestAuction) {
      setFormData({
        title:
          latestAuction.title,

        description:
          latestAuction.description,

        startDate:
          formatDateForInput(
            latestAuction.startDate
          ),

        endDate:
          formatDateForInput(
            latestAuction.endDate
          ),

        auctionItemId:
          latestAuction.auctionItemId,

        isClosed:
          latestAuction.isClosed,

        startingBid:
          Number(
            latestAuction.startingBid ||
              0
          ),
      });
    }
  };

  /* =========================================================
     CLOSE MODAL
  ========================================================= */

  const closeModal = () => {
    setShowModal(false);

    resetForm();
  };

  /* =========================================================
     DETAILS PAGE
  ========================================================= */

  if (selectedAuction) {
    const item =
      getAuctionItem(
        selectedAuction.auctionItemId
      );

    const photo =
      selectedAuction
        .auctionItem
        ?.photo ||
      item?.photo;

    const itemName =
      selectedAuction
        .auctionItem
        ?.name ||
      item?.name ||
      `Item #${selectedAuction.auctionItemId}`;

    const highestBid =
      getHighestBid(
        selectedAuction
      );

    const highestBidder =
      getHighestBidder(
        selectedAuction
      );

    return (
      <div className="max-w-6xl mx-auto p-6 space-y-6">

        {/* =================================================
            DETAILS HEADER
        ================================================= */}

        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl p-8">

          <button
            onClick={
              closeDetails
            }
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-black text-sm uppercase tracking-widest transition-all"
          >
            <ArrowLeft
              size={18}
            />

            Back to My Auctions
          </button>

        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {detailsLoading ? (
          <div className="bg-white rounded-[3rem] border border-slate-100 p-24 flex flex-col items-center">

            <Loader2
              size={48}
              className="animate-spin text-indigo-600"
            />

            <p className="mt-4 text-xs font-black uppercase tracking-widest text-slate-400">
              Loading auction details...
            </p>

          </div>
        ) : (

          <>
            {/* =================================================
                MAIN AUCTION
            ================================================= */}

            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden">

              <div className="grid grid-cols-1 lg:grid-cols-2">

                {/* PHOTO */}

                <div className="bg-slate-50 min-h-[450px] flex items-center justify-center p-10">

                  <div className="w-full h-[400px] rounded-[2.5rem] overflow-hidden bg-white border border-slate-100 flex items-center justify-center">

                    {photo ? (
                      <img
                        src={`${API_BASE_URL}${photo}`}
                        alt={itemName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Gavel
                        size={100}
                        className="text-indigo-200"
                      />
                    )}

                  </div>

                </div>

                {/* DETAILS */}

                <div className="p-10 lg:p-14">

                  <div className="flex items-center justify-between gap-4">

                    <span className="px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-black uppercase tracking-widest">
                      Auction
                    </span>

                    <span
                      className={`px-4 py-2 rounded-full text-[10px] font-black uppercase border ${
                        selectedAuction.isClosed
                          ? "bg-red-50 text-red-600 border-red-100"
                          : "bg-emerald-50 text-emerald-600 border-emerald-100"
                      }`}
                    >
                      {selectedAuction.isClosed
                        ? "Closed"
                        : "Active"}
                    </span>

                  </div>

                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter mt-6">
                    {
                      selectedAuction.title
                    }
                  </h1>

                  <p className="text-slate-500 mt-5 leading-relaxed">
                    {
                      selectedAuction.description
                    }
                  </p>

                  {/* ITEM */}

                  <div className="mt-8 p-5 bg-slate-50 rounded-2xl">

                    <div className="flex items-center gap-3">

                      <Gavel
                        size={20}
                        className="text-indigo-600"
                      />

                      <div>

                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                          Auction Item
                        </p>

                        <p className="font-black text-slate-800 mt-1">
                          {itemName}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* STARTING BID */}

                  <div className="mt-4 p-5 bg-indigo-50 rounded-2xl">

                    <div className="flex items-center gap-3">

                      <DollarSign
                        size={22}
                        className="text-indigo-600"
                      />

                      <div>

                        <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400">
                          Starting Bid
                        </p>

                        <p className="text-2xl font-black text-indigo-700">
                          {Number(
                            selectedAuction.startingBid ||
                              0
                          ).toLocaleString()}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* HIGHEST BID */}

                  <div className="mt-4 p-5 bg-emerald-50 rounded-2xl">

                    <div className="flex items-center gap-3">

                      <Trophy
                        size={22}
                        className="text-emerald-600"
                      />

                      <div>

                        <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500">
                          Highest Bid
                        </p>

                        <p className="text-2xl font-black text-emerald-700">
                          {highestBid >
                          0
                            ? highestBid.toLocaleString()
                            : "No bids yet"}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* HIGHEST BIDDER */}

                  <div className="mt-4 p-5 bg-slate-50 rounded-2xl">

                    <div className="flex items-center gap-3">

                      <User
                        size={22}
                        className="text-slate-500"
                      />

                      <div>

                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                          Highest Bidder
                        </p>

                        <p className="font-black text-slate-800 mt-1">
                          {
                            highestBidder
                          }
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* =================================================
                DATES
            ================================================= */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">

                <div className="flex items-center gap-4">

                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">

                    <Calendar
                      size={22}
                      className="text-indigo-600"
                    />

                  </div>

                  <div>

                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                      Auction Starts
                    </p>

                    <p className="font-black text-slate-800 mt-1">
                      {formatDisplayDate(
                        selectedAuction.startDate
                      )}
                    </p>

                  </div>

                </div>

              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">

                <div className="flex items-center gap-4">

                  <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">

                    <Clock
                      size={22}
                      className="text-red-500"
                    />

                  </div>

                  <div>

                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                      Auction Ends
                    </p>

                    <p className="font-black text-slate-800 mt-1">
                      {formatDisplayDate(
                        selectedAuction.endDate
                      )}
                    </p>

                  </div>

                </div>

              </div>

            </div>

            {/* =================================================
                DESCRIPTION CARD
            ================================================= */}

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">

              <div className="flex items-center gap-3 mb-5">

                <FileText
                  size={20}
                  className="text-indigo-600"
                />

                <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">
                  Auction Description
                </h3>

              </div>

              <p className="text-slate-500 leading-7">
                {
                  selectedAuction.description
                }
              </p>

            </div>

            {/* =================================================
                ACTION BUTTONS
            ================================================= */}

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-6 flex flex-col md:flex-row gap-4">

              {!selectedAuction.isClosed && (
                <button
                  onClick={() =>
                    openEditModal(
                      selectedAuction
                    )
                  }
                  className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  <Edit2
                    size={18}
                  />

                  Edit Auction
                </button>
              )}

              <button
                onClick={() =>
                  handleDelete(
                    selectedAuction.id
                  )
                }
                disabled={
                  selectedAuction.isClosed
                }
                className="flex-1 py-5 bg-red-50 text-red-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-500 hover:text-white transition-all disabled:opacity-30 flex items-center justify-center gap-2"
              >
                <Trash2
                  size={18}
                />

                Delete Auction
              </button>

            </div>

          </>
        )}

        {/* =====================================================
            CREATE / EDIT MODAL
        ===================================================== */}

        {showModal && (
          <AuctionModal
            formData={formData}
            setFormData={setFormData}
            isEditing={isEditing}
            submitting={submitting}
            auctionItems={auctionItems}
            closeModal={closeModal}
            handleSubmit={handleSubmit}
            formatDisplayDate={
              formatDisplayDate
            }
          />
        )}

      </div>
    );
  }

  /* =========================================================
     AUCTION LIST PAGE
  ========================================================= */

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 gap-4">

        <div>

          <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase leading-none">
            My Auctions
          </h2>

          <p className="text-slate-400 font-bold text-xs mt-2 uppercase tracking-widest">
            Manage your auction listings
          </p>

        </div>

        <button
          onClick={
            openCreateModal
          }
          className="bg-indigo-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all active:scale-95"
        >
          <Plus
            size={18}
            className="inline mr-2 -mt-1"
          />

          Add New Auction
        </button>

      </div>

      {/* AUCTION LIST */}

      <div className="grid gap-6">

        {loading ? (

          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[3rem] border border-slate-100">

            <Loader2
              className="animate-spin text-indigo-600 mb-4"
              size={48}
            />

            <span className="font-black text-slate-400 uppercase tracking-widest text-xs">
              Loading Auctions...
            </span>

          </div>

        ) : auctions.length ===
          0 ? (

          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 text-slate-400">

            <AlertCircle
              size={48}
              className="mx-auto mb-4 opacity-20"
            />

            <p className="font-black uppercase tracking-widest text-sm">
              No auctions found
            </p>

          </div>

        ) : (

          auctions.map(
            (auction) => {

              const item =
                getAuctionItem(
                  auction.auctionItemId
                );

              const photo =
                auction
                  .auctionItem
                  ?.photo ||
                item?.photo;

              const itemName =
                auction
                  .auctionItem
                  ?.name ||
                item?.name ||
                `Item #${auction.auctionItemId}`;

              return (

                <div
                  key={
                    auction.id
                  }
                  onClick={() =>
                    openAuctionDetails(
                      auction
                    )
                  }
                  className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 group hover:shadow-xl hover:shadow-slate-200/40 hover:-translate-y-1 transition-all cursor-pointer"
                >

                  {/* PHOTO */}

                  <div className="w-32 h-32 bg-indigo-50 rounded-[2rem] overflow-hidden flex-shrink-0 relative border border-indigo-100 flex items-center justify-center">

                    {photo ? (

                      <img
                        src={`${API_BASE_URL}${photo}`}
                        alt={
                          itemName
                        }
                        className="w-full h-full object-cover"
                      />

                    ) : (

                      <Gavel
                        size={48}
                        className="text-indigo-300"
                      />

                    )}

                  </div>

                  {/* DETAILS */}

                  <div className="flex-1 text-center md:text-left">

                    <div className="flex flex-col md:flex-row items-center gap-3 mb-2">

                      <h3 className="text-2xl font-black text-slate-900 italic tracking-tight">
                        {
                          auction.title
                        }
                      </h3>

                      <span
                        className={`px-4 py-1 rounded-full text-[10px] font-black uppercase border ${
                          auction.isClosed
                            ? "bg-red-50 text-red-600 border-red-100"
                            : "bg-emerald-50 text-emerald-600 border-emerald-100"
                        }`}
                      >
                        {auction.isClosed
                          ? "Closed"
                          : "Active"}
                      </span>

                    </div>

                    {/* STARTING BID */}

                    <div className="flex items-center justify-center md:justify-start gap-1 mt-1">

                      <DollarSign
                        size={16}
                        className="text-indigo-600"
                      />

                      <span className="text-sm font-black text-indigo-600">
                        Starting Bid:
                      </span>

                      <span className="text-sm font-black text-slate-800">
                        {Number(
                          auction.startingBid ||
                            0
                        ).toLocaleString()}
                      </span>

                    </div>

                    {/* DESCRIPTION */}

                    <p className="text-slate-500 text-sm line-clamp-2 font-medium my-3">
                      {
                        auction.description
                      }
                    </p>

                    {/* DATES */}

                    <div className="flex flex-col md:flex-row gap-3 text-xs font-bold text-slate-400">

                      <span className="flex items-center gap-2">

                        <Calendar
                          size={14}
                        />

                        Start:

                        <span className="text-slate-600">
                          {formatDisplayDate(
                            auction.startDate
                          )}
                        </span>

                      </span>

                      <span className="flex items-center gap-2">

                        <Calendar
                          size={14}
                        />

                        End:

                        <span className="text-slate-600">
                          {formatDisplayDate(
                            auction.endDate
                          )}
                        </span>

                      </span>

                    </div>

                    {/* ITEM */}

                    <div className="mt-3">

                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">
                        Item:
                      </span>

                      <span className="text-xs font-bold text-slate-600 ml-2">
                        {itemName}
                      </span>

                    </div>

                  </div>

                  {/* ACTION BUTTONS */}

                  <div
                    className="flex gap-3"
                    onClick={(e) =>
                      e.stopPropagation()
                    }
                  >

                    <button
                      onClick={() =>
                        openEditModal(
                          auction
                        )
                      }
                      disabled={
                        auction.isClosed
                      }
                      className="p-5 bg-slate-50 text-slate-400 rounded-3xl hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-20"
                    >
                      <Edit2
                        size={20}
                      />
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(
                          auction.id
                        )
                      }
                      disabled={
                        auction.isClosed
                      }
                      className="p-5 bg-slate-50 text-slate-400 rounded-3xl hover:bg-red-500 hover:text-white transition-all disabled:opacity-20"
                    >
                      <Trash2
                        size={20}
                      />
                    </button>

                  </div>

                </div>
              );
            }
          )

        )}

      </div>

      {/* =====================================================
          MODAL
      ===================================================== */}

      {showModal && (
        <AuctionModal
          formData={formData}
          setFormData={
            setFormData
          }
          isEditing={isEditing}
          submitting={submitting}
          auctionItems={
            auctionItems
          }
          closeModal={
            closeModal
          }
          handleSubmit={
            handleSubmit
          }
          formatDisplayDate={
            formatDisplayDate
          }
        />
      )}

    </div>
  );
}

/* =========================================================
   AUCTION MODAL
========================================================= */

interface AuctionModalProps {
  formData: AuctionFormData;

  setFormData: React.Dispatch<
    React.SetStateAction<AuctionFormData>
  >;

  isEditing: boolean;

  submitting: boolean;

  auctionItems: AuctionItem[];

  closeModal: () => void;

  handleSubmit: (
    e: React.FormEvent
  ) => void;

  formatDisplayDate: (
    date: string
  ) => string;
}

function AuctionModal({
  formData,
  setFormData,
  isEditing,
  submitting,
  auctionItems,
  closeModal,
  handleSubmit,
  formatDisplayDate,
}: AuctionModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">

      <div className="bg-white w-full max-w-3xl max-h-[95vh] overflow-y-auto rounded-[3.5rem] shadow-2xl border border-white">

        {/* HEADER */}

        <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">

          <div>

            <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">

              {isEditing
                ? "Modify Auction"
                : "Create New Auction"}

            </h3>

            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
              Auction Details
            </p>

          </div>

          <button
            onClick={
              closeModal
            }
            type="button"
            className="p-3 text-slate-400 hover:bg-white hover:text-red-500 rounded-2xl transition-all shadow-sm"
          >
            <X
              size={24}
            />
          </button>

        </div>

        {/* FORM */}

        <form
          onSubmit={
            handleSubmit
          }
          className="p-10"
        >

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            {/* LEFT */}

            <div className="space-y-6">

              {/* TITLE */}

              <div>

                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">
                  Auction Title
                </label>

                <input
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold focus:border-indigo-500 focus:bg-white transition-all"
                  placeholder="e.g. Vintage Rolex Auction"
                  value={
                    formData.title
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      title:
                        e.target.value,
                    })
                  }
                  required
                />

              </div>

              {/* ITEM */}

              <div>

                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">
                  Auction Item
                </label>

                <div className="relative">

                  <select
                    className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold focus:border-indigo-500 focus:bg-white transition-all appearance-none cursor-pointer pr-12"
                    value={
                      formData.auctionItemId
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        auctionItemId:
                          parseInt(
                            e.target.value
                          ),
                      })
                    }
                    required
                  >

                    <option
                      value={0}
                      disabled
                    >
                      Select an auction item...
                    </option>

                    {auctionItems.map(
                      (item) => {
                        const id =
                          item.id ??
                          item.auctionId;

                        return (
                          <option
                            key={id}
                            value={id}
                          >
                            {
                              item.name
                            }
                          </option>
                        );
                      }
                    )}

                  </select>

                  <ChevronDown
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none"
                    size={20}
                  />

                </div>

              </div>

              {/* DESCRIPTION */}

              <div>

                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">
                  Description
                </label>

                <textarea
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold h-32 resize-none focus:border-indigo-500 focus:bg-white transition-all"
                  placeholder="Provide auction details..."
                  value={
                    formData.description
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description:
                        e.target.value,
                    })
                  }
                  required
                />

              </div>

              {/* STARTING BID */}

              <div>

                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">
                  Starting Bid
                </label>

                <div className="relative">

                  <DollarSign
                    size={20}
                    className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-400"
                  />

                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="w-full p-5 pl-12 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold focus:border-indigo-500 focus:bg-white transition-all"
                    placeholder="Enter starting bid"
                    value={
                      formData.startingBid ===
                      0
                        ? ""
                        : formData.startingBid
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        startingBid:
                          Number(
                            e.target.value
                          ),
                      })
                    }
                    required
                  />

                </div>

              </div>

            </div>

            {/* RIGHT */}

            <div className="space-y-6">

              {/* START */}

              <div>

                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">
                  Start Date & Time
                </label>

                <input
                  type="datetime-local"
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold focus:border-indigo-500 focus:bg-white transition-all"
                  value={
                    formData.startDate
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      startDate:
                        e.target.value,
                    })
                  }
                  required
                />

              </div>

              {/* END */}

              <div>

                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">
                  End Date & Time
                </label>

                <input
                  type="datetime-local"
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] outline-none font-bold focus:border-indigo-500 focus:bg-white transition-all"
                  value={
                    formData.endDate
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      endDate:
                        e.target.value,
                    })
                  }
                  required
                />

              </div>

              {/* STATUS */}

              <div className="bg-slate-50 rounded-[1.5rem] p-5">

                <label className="flex items-center justify-between cursor-pointer">

                  <div>

                    <p className="font-black text-slate-700 text-sm uppercase tracking-wide">
                      Auction Status
                    </p>

                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">

                      {formData.isClosed
                        ? "Auction is closed"
                        : "Auction is active"}

                    </p>

                  </div>

                  <input
                    type="checkbox"
                    checked={
                      formData.isClosed
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isClosed:
                          e.target.checked,
                      })
                    }
                    className="w-6 h-6 accent-indigo-600"
                  />

                </label>

              </div>

              {/* SUMMARY */}

              <div className="border-2 border-dashed border-slate-100 rounded-[2rem] p-6">

                <div className="flex items-center gap-3 mb-4">

                  <Gavel
                    size={20}
                    className="text-indigo-600"
                  />

                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Auction Summary
                  </span>

                </div>

                <p className="font-black text-slate-800">
                  {formData.title ||
                    "New Auction"}
                </p>

                <div className="flex items-center gap-2 mt-3">

                  <DollarSign
                    size={16}
                    className="text-indigo-600"
                  />

                  <span className="text-xs font-black text-slate-500 uppercase">
                    Starting Bid:
                  </span>

                  <span className="text-sm font-black text-indigo-600">
                    {Number(
                      formData.startingBid ||
                        0
                    ).toLocaleString()}
                  </span>

                </div>

                <p className="text-xs text-slate-400 font-medium mt-3">

                  {formData.startDate
                    ? formatDisplayDate(
                        formData.startDate
                      )
                    : "Start date not selected"}

                  {" → "}

                  {formData.endDate
                    ? formatDisplayDate(
                        formData.endDate
                      )
                    : "End date not selected"}

                </p>

              </div>

            </div>

          </div>

          {/* SUBMIT */}

          <div className="mt-10">

            <button
              type="submit"
              disabled={
                submitting
              }
              className="w-full bg-indigo-600 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:bg-slate-200 flex justify-center items-center"
            >

              {submitting ? (
                <Loader2
                  className="animate-spin"
                />
              ) : isEditing ? (
                "Update Auction"
              ) : (
                "Confirm Auction"
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}