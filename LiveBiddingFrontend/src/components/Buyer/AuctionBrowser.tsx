import { useEffect, useState } from "react";
import { 
  Search, Gavel, Clock, Tag, Filter, 
  ArrowLeft, ArrowRight, Hammer, Loader2, 
  LayoutGrid, ChevronRight, Wallet, Info
} from "lucide-react";
import { toast } from "react-toastify";

interface Auction {
  title: string;
  description: string;
  photo: string; // Base64 string from your API
  category: string;
  startDate: string;
  endDate: string;
}

const API_BASE_URL = "https://localhost:7095";

export default function AuctionBrowser() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewingAuction, setViewingAuction] = useState<Auction | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Category list based on your system categories
  const categories = ["All", "Electronics", "Collectibles", "Antiques", "Vehicles", "Real Estate"];

  useEffect(() => {
    fetchAuctions();
  }, [selectedCategory]);

  const fetchAuctions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      
      // Determine endpoint based on category
      const endpoint = selectedCategory === "All" 
        ? `${API_BASE_URL}/api/Buyer/getAllAuctions`
        : `${API_BASE_URL}/api/Buyer/getAuctionsByCategory/${selectedCategory}`;

      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}`, 'accept': '*/*' }
      });

      const json = await response.json();
      if (response.ok) {
        setAuctions(json.data || []);
      } else {
        toast.error(json.message || "Failed to load auctions");
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeRemaining = (endDate: string) => {
    const total = Date.parse(endDate) - Date.parse(new Date().toString());
    if (total <= 0) return "Expired";
    const days = Math.floor(total / (1000 * 60 * 60 * 24));
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    return days > 0 ? `${days}d ${hours}h left` : `${hours}h remaining`;
  };

  const filteredAuctions = auctions.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- DETAIL VIEW ---
  if (viewingAuction) {
    return (
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 min-h-full animate-fadeIn overflow-hidden">
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 p-6 flex items-center justify-between">
          <button 
            onClick={() => setViewingAuction(null)} 
            className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 font-black uppercase text-xs tracking-widest transition-all"
          >
            <ArrowLeft size={18} /> Back to Marketplace
          </button>
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
            Auction ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
          </div>
        </div>

        <div className="max-w-6xl mx-auto p-10">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Image Section */}
            <div className="space-y-6">
                <div className="w-full aspect-square rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100">
                    <img 
                        src={`data:image/jpeg;base64,${viewingAuction.photo}`} 
                        className="w-full h-full object-cover" 
                        alt={viewingAuction.title} 
                    />
                </div>
                <div className="flex gap-4">
                    <div className="flex-1 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Starts</p>
                        <p className="font-bold text-slate-700">{new Date(viewingAuction.startDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex-1 bg-red-50 p-6 rounded-[2rem] border border-red-100">
                        <p className="text-[10px] font-black text-red-400 uppercase mb-1">Ends</p>
                        <p className="font-bold text-red-700">{new Date(viewingAuction.endDate).toLocaleDateString()}</p>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="space-y-8">
                <div>
                    <span className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-indigo-100">
                        {viewingAuction.category}
                    </span>
                    <h1 className="text-5xl font-black text-slate-900 mt-4 leading-tight italic">
                        {viewingAuction.title}
                    </h1>
                </div>

                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Info size={16} className="text-indigo-600" /> Item Description
                    </h3>
                    <p className="text-slate-600 leading-relaxed font-medium text-lg">
                        {viewingAuction.description}
                    </p>
                </div>

                <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10"><Gavel size={80} /></div>
                    <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Bidding Portal</p>
                    <div className="flex items-end gap-3 mb-8">
                        <span className="text-4xl font-black">$---</span>
                        <span className="text-slate-500 mb-1 font-bold">Starting Price</span>
                    </div>
                    <button className="w-full bg-indigo-600 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-500 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl shadow-indigo-500/20">
                        Place Your Bid <ArrowRight size={20} />
                    </button>
                </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- LIST VIEW ---
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Search and Category Bar */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                    type="text"
                    placeholder="Search auctions (e.g. Vintage Watch)..."
                    className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[2rem] outline-none font-bold text-slate-700 shadow-sm focus:ring-4 ring-indigo-50"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
            <div className="bg-white p-2 rounded-[2rem] border border-slate-100 flex gap-1 overflow-x-auto no-scrollbar">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                            selectedCategory === cat 
                            ? 'bg-indigo-600 text-white shadow-lg' 
                            : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {/* AUCTION GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
           <div className="col-span-full flex flex-col items-center py-20">
             <Loader2 className="animate-spin text-indigo-600" size={48} />
             <p className="text-slate-400 font-black text-xs uppercase tracking-[0.3em] mt-4">Loading Auctions...</p>
           </div>
        ) : filteredAuctions.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <Hammer size={60} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-500 font-black uppercase text-sm tracking-widest">No active auctions in this category</p>
            <button onClick={() => setSelectedCategory("All")} className="mt-4 text-indigo-600 font-bold hover:underline">Clear Filters</button>
          </div>
        ) : (
            filteredAuctions.map((auction, idx) => (
            <div 
                key={idx} 
                onClick={() => setViewingAuction(auction)} 
                className="bg-white p-5 rounded-[2.8rem] border border-slate-100 flex flex-col gap-6 shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all cursor-pointer group animate-fadeIn"
            >
              <div className="relative w-full aspect-[4/3] rounded-[2.2rem] overflow-hidden bg-slate-100">
                <img 
                    src={`data:image/jpeg;base64,${auction.photo}`} 
                    alt="" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm">
                    {auction.category}
                </div>
                <div className="absolute bottom-4 left-4 right-4 bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl flex justify-between items-center text-white">
                    <span className="text-[10px] font-black uppercase tracking-tighter flex items-center gap-2">
                        <Clock size={12} className="text-indigo-400"/> {getTimeRemaining(auction.endDate)}
                    </span>
                    <ChevronRight size={16} className="text-indigo-400" />
                </div>
              </div>
              
              <div className="px-2 pb-2 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 italic">
                    {auction.title}
                  </h3>
                  <p className="text-slate-500 text-xs line-clamp-2 mt-2 leading-relaxed font-medium">
                    {auction.description}
                  </p>
                </div>
                
                <div className="flex items-center justify-between mt-6 pt-5 border-t border-slate-50">
                   <div className="flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-widest">
                      <Gavel size={16} /> Place Bid
                   </div>
                   <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                      <ArrowRight size={18} />
                   </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}