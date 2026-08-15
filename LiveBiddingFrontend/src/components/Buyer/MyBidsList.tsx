import { useEffect, useState } from "react";
import { 
  Gavel, Trophy, Clock, AlertCircle, 
  Loader2, Wallet, ArrowRight, ArrowLeft, 
  Hammer, Eye, X, Info, Tag, TrendingUp,
  CheckCircle2, AlertTriangle, Package
} from "lucide-react";
import { toast } from "react-toastify";

interface AuctionBid {
  auctionId: number;
  title: string;
  category: string;
  imageUrl: string | null;
  myBidAmount: number;
  currentHighestBid: number;
  endTime: string;
  isWinning: boolean;
  status: string; // "Active", "Ended", "Sold"
  description: string;
}

export default function MyBidsList() {
  const [bids, setBids] = useState<AuctionBid[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAuction, setSelectedAuction] = useState<AuctionBid | null>(null);

  const API_BASE_URL = "https://localhost:7095";
  const token = localStorage.getItem("token") || "";

  useEffect(() => {
    fetchMyBids();
  }, []);

  const fetchMyBids = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/Buyer/myAuctionBids`, {
        headers: { 
            'Authorization': `Bearer ${token}`,
            'accept': '*/*'
        }
      });
      const json = await response.json();
      
      // Matches your controller's return Ok(new { result.Message, result.Data })
      if (response.ok) {
        setBids(json.data || []);
      } else {
        toast.error(json.message || "Failed to fetch bids");
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  }

  const formatTimeRemaining = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    if (diff <= 0) return "Ended";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m left`;
  };

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 flex items-start gap-5 hover:shadow-md transition-all">
      <div className={`p-4 rounded-2xl ${color}`}>{Icon}</div>
      <div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{label}</p>
        <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
      </div>
    </div>
  );

  // --- DETAIL VIEW FOR A SPECIFIC AUCTION ---
  if (selectedAuction) {
    return (
      <div className="space-y-8 animate-fadeIn pb-10">
        <button onClick={() => setSelectedAuction(null)} className="flex items-center gap-2 text-indigo-600 font-black uppercase text-xs tracking-widest hover:gap-4 transition-all">
          <ArrowLeft size={18} /> Back to My Bids
        </button>

        <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm">
          <div className="h-40 bg-slate-900 relative">
             <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
          </div>
          <div className="px-10 pb-10">
            <div className="relative -mt-16 flex items-end gap-8 mb-10">
              <div className="w-40 h-40 bg-white p-2 rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
                {selectedAuction.imageUrl ? (
                  <img src={`${API_BASE_URL}${selectedAuction.imageUrl}`} className="w-full h-full object-cover rounded-[2rem]" />
                ) : <div className="w-full h-full bg-slate-50 flex items-center justify-center text-slate-200"><Hammer size={48} /></div>}
              </div>
              <div className="mb-4">
                <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest border border-indigo-100">{selectedAuction.category}</span>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter mt-2 italic">{selectedAuction.title}</h2>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-10">
              <div className="space-y-6">
                 <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4"><Info size={16}/> Item Description</h4>
                    <p className="text-slate-600 leading-relaxed font-medium">{selectedAuction.description || "No detailed description provided for this item."}</p>
                 </div>
                 <div className="flex gap-4">
                    <div className="flex-1 p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
                        <p className="text-[9px] font-black text-emerald-600 uppercase mb-1">Your Bid</p>
                        <p className="text-2xl font-black text-emerald-700">${selectedAuction.myBidAmount}</p>
                    </div>
                    <div className="flex-1 p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                        <p className="text-[9px] font-black text-indigo-600 uppercase mb-1">Market High</p>
                        <p className="text-2xl font-black text-indigo-700">${selectedAuction.currentHighestBid}</p>
                    </div>
                 </div>
              </div>
              
              <div className="space-y-6">
                 <div className={`p-8 rounded-[2.5rem] border flex flex-col items-center justify-center text-center space-y-4 ${selectedAuction.isWinning ? 'bg-emerald-600 text-white border-emerald-500 shadow-xl shadow-emerald-100' : 'bg-white border-slate-100'}`}>
                    {selectedAuction.isWinning ? <Trophy size={48} /> : <AlertTriangle size={48} className="text-amber-500" />}
                    <div>
                        <h3 className="text-xl font-black uppercase tracking-widest">{selectedAuction.isWinning ? "You are Winning!" : "You've been Outbid"}</h3>
                        <p className={`text-sm font-medium ${selectedAuction.isWinning ? 'text-emerald-100' : 'text-slate-400'}`}>
                            {selectedAuction.isWinning ? "Maintain your lead until the timer hits zero." : "Increase your bid to regain the leading position."}
                        </p>
                    </div>
                    {!selectedAuction.isWinning && (
                        <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-900 transition-all">Increase Bid</button>
                    )}
                 </div>
                 <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Clock className="text-slate-400" size={20} />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Ending In</span>
                    </div>
                    <span className="text-xl font-black text-slate-900">{formatTimeRemaining(selectedAuction.endTime)}</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* 1. AUCTION STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<TrendingUp className="w-6 h-6 text-indigo-600" />} label="Active Bids" value={bids.length} color="bg-indigo-50" />
        <StatCard icon={<Trophy className="w-6 h-6 text-emerald-600" />} label="Winning" value={bids.filter(b => b.isWinning).length} color="bg-emerald-50" />
        <StatCard icon={<AlertCircle className="w-6 h-6 text-amber-600" />} label="Outbid" value={bids.filter(b => !b.isWinning && b.status === "Active").length} color="bg-amber-50" />
        <StatCard icon={<Package className="w-6 h-6 text-slate-600" />} label="Completed" value={bids.filter(b => b.status !== "Active").length} color="bg-slate-50" />
      </div>

      {/* 2. BIDDING QUEUE */}
      <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-10">
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic flex items-center gap-3">
                <Gavel className="text-indigo-600" /> My Bidding Activity
            </h3>
            <button onClick={fetchMyBids} className="p-2 hover:bg-slate-50 rounded-xl transition-all text-slate-400 hover:text-indigo-600">
                <Loader2 className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center py-20">
            <Loader2 className="animate-spin text-indigo-600" size={40} />
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] mt-4">Syncing Live Market...</p>
          </div>
        ) : bids.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
             <Hammer size={48} className="mx-auto text-slate-200 mb-4" />
             <p className="text-slate-400 font-black uppercase text-xs tracking-widest">You haven't placed any bids yet.</p>
             <button className="mt-6 px-8 py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">Browse Marketplace</button>
          </div>
        ) : (
          <div className="grid gap-6">
            {bids.map((bid) => (
              <div 
                key={bid.auctionId} 
                onClick={() => setSelectedAuction(bid)}
                className="group bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer"
              >
                <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
                  
                  {/* ITEM INFO */}
                  <div className="flex items-center gap-6 flex-1">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl overflow-hidden border border-slate-100 flex-shrink-0">
                      {bid.imageUrl ? (
                        <img src={`${API_BASE_URL}${bid.imageUrl}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      ) : <Hammer className="w-full h-full p-6 text-slate-200" />}
                    </div>
                    <div>
                      <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md">{bid.category}</span>
                      <h4 className="font-black text-slate-900 text-xl leading-tight mt-1 group-hover:text-indigo-600 transition-colors italic">{bid.title}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-1">
                         <Clock size={12} /> {formatTimeRemaining(bid.endTime)}
                      </p>
                    </div>
                  </div>

                  {/* PRICE DATA */}
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Your Bid</p>
                        <p className="text-xl font-black text-slate-900">${bid.myBidAmount}</p>
                    </div>
                    <div className="w-px h-10 bg-slate-100 hidden lg:block"></div>
                    <div className="text-center">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">High Bid</p>
                        <p className={`text-xl font-black ${bid.isWinning ? 'text-emerald-600' : 'text-amber-500'}`}>${bid.currentHighestBid}</p>
                    </div>
                  </div>

                  {/* STATUS BADGE */}
                  <div className="flex items-center gap-4">
                    <div className={`px-5 py-2 rounded-2xl border font-black text-[10px] uppercase tracking-widest flex items-center gap-2 ${
                        bid.isWinning 
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                        : 'bg-amber-50 text-amber-600 border-amber-100'
                    }`}>
                      {bid.isWinning ? <Trophy size={14} /> : <AlertTriangle size={14} />}
                      {bid.isWinning ? 'Winning' : 'Outbid'}
                    </div>
                    
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                        <ArrowRight size={20} />
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}