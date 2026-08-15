import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Home, Gavel, Hammer, Search, 
  MessageSquare, LogOut, Loader2, Clock, 
  Bell, User, XCircle, Wallet, TrendingUp,
  Tag, LayoutGrid, Trophy, ArrowUpRight
} from 'lucide-react';

// Sub-components
import BuyerProfile from '../components/Buyer/BuyerProfile';
import MyBidsList from '../components/Buyer/MyBidsList';
import AuctionBrowser from '../components/Buyer/AuctionBrowser';

interface Auction {
  id: number;
  title: string;
  description: string;
  startingPrice: number;
  currentBid: number;
  endTime: string;
  sellerId: string;
  category: string;
  imageUrl: string | null;
  status: string;
}

const API_BASE_URL = 'https://localhost:7095';

export default function BuyerDashboard() {
  const { logout, token, user } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(true);
  const [myBids, setMyBids] = useState([]);
  const [liveAuctions, setLiveAuctions] = useState<Auction[]>([]);
  const [winningCount, setWinningCount] = useState(0);
  const [selectedAuction, setSelectedAuction] = useState<Auction | null>(null);
  const [bidAmount, setBidAmount] = useState<number>(0);

  useEffect(() => {
    if (token && user) { fetchDashboardData(); } 
    else { navigate('/'); }
  }, [token, user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}`, 'accept': '*/*' };
      const [allAuctionsRes, myBidsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/Buyer/getAllAuctions`, { headers }),
        fetch(`${API_BASE_URL}/api/Buyer/GetMyBidsByUserId/${user?.id}`, { method: 'POST', headers }),
      ]);

      const auctionsJson = await allAuctionsRes.json();
      const bidsJson = await myBidsRes.json();

      const auctionsArray = Array.isArray(auctionsJson) ? auctionsJson : (auctionsJson?.data || []);
      const bidsArray = Array.isArray(bidsJson) ? bidsJson : (bidsJson?.data || []);

      setLiveAuctions(auctionsArray);
      setMyBids(bidsArray);
      setWinningCount(bidsArray.filter((b: any) => b.isWinning).length);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={48} /></div>;

  return (
    <div className="flex h-screen bg-white">
      {/* SIDEBAR */}
      <div className="w-72 bg-slate-900 text-white shadow-2xl flex flex-col">
        <div className="p-8">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-600 p-2 rounded-xl"><Gavel size={24}/></div>
             <h1 className="text-2xl font-black tracking-tighter italic">BidLive</h1>
          </div>
        </div>
        <nav className="mt-4 flex-1 px-4 space-y-2">
          <button onClick={() => setActiveTab('home')} className={`w-full text-left px-6 py-4 flex items-center gap-4 rounded-2xl ${activeTab === 'home' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <Home size={20}/> <span className="text-sm font-black uppercase tracking-widest">Marketplace</span>
          </button>
          <button onClick={() => setActiveTab('browse')} className={`w-full text-left px-6 py-4 flex items-center gap-4 rounded-2xl ${activeTab === 'browse' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <Search size={20}/> <span className="text-sm font-black uppercase tracking-widest">Browse</span>
          </button>
          <button onClick={() => setActiveTab('my-bids')} className={`w-full text-left px-6 py-4 flex items-center gap-4 rounded-2xl ${activeTab === 'my-bids' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <TrendingUp size={20}/> <span className="text-sm font-black uppercase tracking-widest">My Bids</span>
          </button>
        </nav>
        <div className="p-6">
            <button onClick={handleLogout} className="w-full py-4 rounded-2xl bg-slate-800 hover:bg-red-500 text-slate-300 font-black text-xs uppercase transition-all">Logout</button>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">
        <header className="bg-white border-b border-slate-100 p-6 px-10 flex justify-between items-center">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight italic">Welcome, {user?.name?.split(' ')[0]}!</h2>
          <div onClick={() => setActiveTab('profile')} className="flex items-center gap-4 cursor-pointer group">
              <div className="text-right">
                 <p className="text-sm font-black text-slate-900 uppercase">{user?.name}</p>
                 <p className="text-[9px] text-indigo-600 font-black uppercase">Verified Buyer</p>
              </div>
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 overflow-hidden group-hover:ring-2 ring-indigo-500 transition-all">
                {user?.photo ? <img src={`${API_BASE_URL}${user.photo}`} alt="Profile" className="w-full h-full object-cover" /> : <User size={24} />}
              </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-10">
          <div className="max-w-7xl mx-auto">
            {/* TABS SWITCHER */}
            {activeTab === 'home' && (
              <div className="space-y-10 animate-fadeIn">
                <div className="grid md:grid-cols-4 gap-6">
                  <div className="bg-white rounded-[2rem] border border-slate-100 p-8">
                      <Tag className="text-indigo-600" size={24}/>
                      <h3 className="text-slate-400 text-[10px] font-black uppercase mt-4">Active Bids</h3>
                      <p className="text-4xl font-black text-slate-900 mt-1">{myBids.length}</p>
                  </div>
                  <div className="bg-white rounded-[2rem] border border-slate-100 p-8">
                      <Trophy className="text-amber-500" size={24}/>
                      <h3 className="text-slate-400 text-[10px] font-black uppercase mt-4">Won</h3>
                      <p className="text-4xl font-black text-slate-900 mt-1">{winningCount}</p>
                  </div>
                  <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-100">
                      <Wallet className="text-indigo-200" size={24}/>
                      <h3 className="text-indigo-200 text-[10px] font-black uppercase mt-4">Balance</h3>
                      <p className="text-4xl font-black mt-1">$4,250</p>
                  </div>
                  <div className="bg-white rounded-[2rem] border border-slate-100 p-8">
                      <Clock className="text-red-500" size={24}/>
                      <h3 className="text-slate-400 text-[10px] font-black uppercase mt-4">Items</h3>
                      <p className="text-4xl font-black text-slate-900 mt-1">{liveAuctions.length}</p>
                  </div>
                </div>

                <div className="bg-white rounded-[3rem] border border-slate-100 p-10">
                  <h3 className="text-2xl font-black mb-10 flex items-center gap-3"><TrendingUp className="text-indigo-600" /> Hot Auctions</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    {liveAuctions.slice(0, 4).map((auction) => (
                      <div key={auction.id} className="flex items-center gap-6 p-6 rounded-[2.5rem] bg-slate-50/50 hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-indigo-100">
                        <div className="w-24 h-24 bg-white rounded-3xl overflow-hidden border border-slate-100">
                          {auction.imageUrl ? <img src={`${API_BASE_URL}${auction.imageUrl}`} className="w-full h-full object-cover" /> : <Hammer className="w-full h-full p-6 text-slate-200" />}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-black text-slate-900">{auction.title}</h4>
                          <p className="text-xl font-black text-slate-900 mt-2">${auction.currentBid || auction.startingPrice}</p>
                          <button onClick={() => setSelectedAuction(auction)} className="mt-4 p-2 bg-indigo-600 text-white rounded-xl"><ArrowUpRight size={18} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'profile' && <BuyerProfile />}
            {activeTab === 'browse' && <AuctionBrowser />}
            {activeTab === 'my-bids' && <MyBidsList />}
          </div>
        </main>
      </div>
    </div>
  );
}