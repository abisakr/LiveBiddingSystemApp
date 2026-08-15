import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ChevronRight, Star, ShieldCheck, Gavel, 
  MapPin, MessageSquare, Send, X, User, 
  Wallet, Loader2, Calendar, ThumbsUp, 
  MessageCircle, Share2, Hammer, ShoppingBag,
  TrendingUp, Clock, Search, Globe
} from 'lucide-react';

// Component Imports (Updated naming for Bidding context)
import AdminLogin from '../components/Admin/AdminLogin';
import BuyerLogin from '../components/buyer/BuyerLogin';
import SellerLogin from '../components/seller/SellerLogin';
import BuyerRegister from '../components/buyer/BuyerRegister';
import SellerRegister from '../components/seller/SellerRegister';

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // --- UI States ---
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authType, setAuthType] = useState<'buyer' | 'seller' | 'admin'>('buyer');
  const [isLogin, setIsLogin] = useState(true);
  
  // --- Feedback State ---
  const [feedback, setFeedback] = useState({ email: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Mock Live Auction Data ---
  const [activeAuctions] = useState([
    {
      id: 1,
      seller: "Vintage Collections Ltd",
      category: "Antiques",
      title: "19th Century Grandfather Clock",
      excerpt: "A perfectly preserved mahogany masterpiece. Features original brass weights and chime mechanism. Current bid holds at $4,500.",
      bids: 24,
      timeLeft: "14m 20s",
      currentPrice: "$4,500"
    },
    {
      id: 2,
      seller: "TechHub Resale",
      category: "Electronics",
      title: "MacBook Pro M3 Max - Factory Sealed",
      excerpt: "14-inch model, 64GB RAM, 2TB SSD. Full international warranty included. Starting price was $1,500.",
      bids: 56,
      timeLeft: "02m 45s",
      currentPrice: "$2,850"
    }
  ]);

  useEffect(() => {
    if (isAuthenticated && user) {
      const paths: Record<string, string> = {
        buyer: '/buyer-dashboard',
        seller: '/seller-dashboard',
        admin: '/admin-dashboard'
      };
      navigate(paths[user.role] || '/');
    }
  }, [isAuthenticated, user, navigate]);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Updated to your new API structure
      const response = await fetch('https://localhost:5001/api/Feedback/Submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'accept': '*/*' },
        body: JSON.stringify(feedback),
      });
      if (response.ok) {
        alert("Thank you! Your feedback helps us improve the bidding experience.");
        setFeedback({ email: '', description: '' });
      }
    } catch (error) {
      alert("Failed to send feedback. Our servers are currently busy.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openAuth = (type: 'buyer' | 'seller' | 'admin', login = true) => {
    setAuthType(type);
    setIsLogin(login);
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-indigo-100">
      
      {/* --- FIXED NAVBAR --- */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5 group cursor-pointer" onClick={() => window.scrollTo(0,0)}>
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200 group-hover:rotate-12 transition-transform">
              <Gavel size={24} />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase italic">BidLive</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-[11px] font-black uppercase tracking-[0.15em] text-slate-500">
            <a href="#live-auctions" className="hover:text-indigo-600 transition-colors">Live Auctions</a>
            <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">How it Works</a>
            <button 
              onClick={() => openAuth('buyer')}
              className="bg-slate-900 text-white px-7 py-3 rounded-xl hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200"
            >
              Start Bidding
            </button>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="pt-40 pb-24 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">
              <TrendingUp size={14} /> Real-Time Bidding Engine Active
            </div>
            <h1 className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter">
              Winning <br /> <span className="text-indigo-600 underline decoration-slate-100">Simplified.</span>
            </h1>
            <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-lg">
              Experience the thrill of <span className="text-slate-900 font-bold">SignalR Powered Auctions</span>. 
              Bid on premium items with instant updates and secure JWT-protected transactions.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <button onClick={() => openAuth('buyer', false)} className="bg-indigo-600 text-white px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 hover:-translate-y-1 transition-all shadow-2xl shadow-indigo-200 flex items-center gap-2">
                Join as Buyer <ChevronRight size={18}/>
              </button>
              <button onClick={() => openAuth('seller', true)} className="bg-white border-2 border-slate-100 text-slate-900 px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all">
                Seller Dashboard
              </button>
            </div>
          </div>

          {/* Hero Visuals */}
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 blur-[140px] opacity-15 rounded-full"></div>
            <div className="relative grid grid-cols-2 gap-4">
               <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-2xl space-y-4 translate-y-8">
                  <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600"><ShieldCheck /></div>
                  <h3 className="font-black text-lg">Verified Bids</h3>
                  <p className="text-sm text-slate-500 font-medium">Fraud-proof bidding with secure escrow.</p>
               </div>
               <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl space-y-4">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white"><Clock /></div>
                  <h3 className="font-black text-lg">Live Sync</h3>
                  <p className="text-sm text-slate-400 font-medium">Zero-latency SignalR communication.</p>
               </div>
            </div>
          </div>
        </div>
      </header>

      {/* --- LIVE AUCTIONS SECTION --- */}
      <section id="live-auctions" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="max-w-xl">
               <h2 className="text-xs font-black text-indigo-600 uppercase tracking-[0.3em] mb-3">Ending Soon</h2>
               <h3 className="text-4xl font-black tracking-tighter uppercase leading-none">Live Bidding Arena</h3>
               <p className="text-slate-500 mt-4 font-medium">Join active rooms and place your bids. Real-time updates ensure you never miss a beat.</p>
            </div>
            <button className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors">
              Explore All Items <ChevronRight size={16}/>
            </button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Auction Feed */}
            <div className="lg:col-span-2 space-y-8">
              {activeAuctions.map((item) => (
                <article key={item.id} className="bg-white p-8 md:p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all group">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <ShoppingBag size={24} />
                       </div>
                       <div>
                          <h4 className="font-black text-sm uppercase">{item.seller}</h4>
                          <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest">{item.category}</p>
                       </div>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest animate-pulse flex items-center gap-1">
                            <Clock size={12}/> {item.timeLeft}
                        </span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-black group-hover:text-indigo-600 transition-colors cursor-pointer">{item.title}</h3>
                    <div className="bg-indigo-50 px-4 py-2 rounded-xl">
                        <span className="text-lg font-black text-indigo-700">{item.currentPrice}</span>
                    </div>
                  </div>
                  
                  <p className="text-slate-500 leading-relaxed font-medium mb-8">
                    {item.excerpt}
                  </p>

                  <div className="flex items-center gap-6 pt-6 border-t border-slate-50">
                    <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors font-black text-[10px] uppercase tracking-widest">
                      <TrendingUp size={16} /> {item.bids} Active Bids
                    </button>
                    <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors font-black text-[10px] uppercase tracking-widest">
                      <MessageSquare size={16} /> Live Chat Room
                    </button>
                    <button onClick={() => openAuth('buyer')} className="ml-auto bg-indigo-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all">
                      Place Bid
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Sidebar Stats */}
            <div className="space-y-6">
               <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/20 blur-3xl"></div>
                  <TrendingUp className="text-indigo-500 mb-6" size={32}/>
                  <h4 className="text-xl font-black mb-2">Market Pulse</h4>
                  <p className="text-slate-400 text-sm mb-6">Real-time stats across all active bidding categories.</p>
                  <div className="space-y-4">
                     {[
                       { label: 'Active Buyers', val: '2.4k' },
                       { label: 'Pending Approvals', val: '142' },
                       { label: 'Total Volume', val: '$1.2M' },
                     ].map((s, i) => (
                       <div key={i} className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{s.label}</span>
                          <span className="font-black text-indigo-400">{s.val}</span>
                       </div>
                     ))}
                  </div>
               </div>
               
               <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 space-y-4 shadow-sm">
                  <div className="bg-indigo-50 w-12 h-12 rounded-xl flex items-center justify-center text-indigo-600"><Hammer size={24}/></div>
                  <h4 className="text-lg font-black uppercase tracking-tight">Become a Seller?</h4>
                  <p className="text-slate-500 text-sm font-medium leading-relaxed">List your items, set starting prices, and let our engine handle the real-time bidding logic.</p>
                  <button onClick={() => openAuth('seller')} className="w-full py-3 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">Open Seller Account</button>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEEDBACK SECTION --- */}
      <section id="feedback" className="py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto bg-slate-900 rounded-[4rem] p-12 md:p-20 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/30 blur-[100px] rounded-full -mr-32 -mt-32"></div>
          <div className="relative z-10 text-center space-y-8">
            <h2 className="text-5xl font-black tracking-tighter uppercase">Platform Feedback.</h2>
            <p className="text-slate-400 font-medium max-w-lg mx-auto text-lg leading-relaxed">Help us refine the bidding algorithms and real-time synchronization features.</p>
            
            <form onSubmit={handleFeedbackSubmit} className="max-w-xl mx-auto space-y-4 pt-6">
              <input 
                type="email" 
                placeholder="Your Email Address"
                className="w-full bg-white/5 border border-white/10 p-5 rounded-3xl outline-none focus:ring-2 ring-indigo-500 focus:bg-white/10 transition-all font-bold placeholder:text-white/20"
                value={feedback.email}
                onChange={(e) => setFeedback({...feedback, email: e.target.value})}
                required
              />
              <textarea 
                placeholder="How was your bidding experience?"
                className="w-full bg-white/5 border border-white/10 p-5 rounded-3xl outline-none focus:ring-2 ring-indigo-500 focus:bg-white/10 transition-all font-bold h-40 placeholder:text-white/20 resize-none"
                value={feedback.description}
                onChange={(e) => setFeedback({...feedback, description: e.target.value})}
                required
              />
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-indigo-600 p-5 rounded-3xl font-black uppercase tracking-[0.2em] hover:bg-indigo-500 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl shadow-indigo-900/40"
              >
                {isSubmitting ? <Loader2 className="animate-spin"/> : <Send size={20}/>}
                Send Report
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="py-16 px-6 border-t border-slate-100 text-center bg-white">
        <div className="flex flex-col items-center gap-6">
           <div className="flex items-center gap-2 opacity-30">
              <Gavel size={20} />
              <span className="text-sm font-black uppercase tracking-tighter">BidLive System</span>
           </div>
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">&copy; 2026 BidLive • Real-Time Auction Infrastructure</p>
        </div>
      </footer>

      {/* --- AUTH MODAL SYSTEM --- */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-slate-900/60 backdrop-blur-md">
          <div className={`bg-white w-full ${isLogin && authType === 'admin' ? 'max-w-md' : isLogin ? 'max-w-lg' : 'max-w-5xl'} max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden relative flex flex-col`}>
            
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-8 right-8 p-3 hover:bg-slate-100 rounded-full transition-colors z-[120] text-slate-400"
            >
              <X size={28} />
            </button>

            {/* Role Tabs */}
            <div className="p-8 pb-4">
              <div className="max-w-sm mx-auto flex gap-2 bg-slate-50 p-1.5 rounded-2xl">
                 <button onClick={() => {setAuthType('buyer'); setIsLogin(true);}} className={`flex-1 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${authType === 'buyer' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Buyer</button>
                 <button onClick={() => {setAuthType('seller'); setIsLogin(true);}} className={`flex-1 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${authType === 'seller' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>Seller</button>
                 <button onClick={() => {setAuthType('admin'); setIsLogin(true);}} className={`flex-1 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${authType === 'admin' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400'}`}>Admin</button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-8 md:px-12 pb-12">
              <div className="mt-4">
                <div className="animate-fadeIn">
                  {authType === 'buyer' && (isLogin ? <BuyerLogin /> : <BuyerRegister />)}
                  {authType === 'seller' && (isLogin ? <SellerLogin /> : <SellerRegister />)}
                  {authType === 'admin' && <AdminLogin />}
                </div>

                {authType !== 'admin' && (
                  <div className="mt-10 text-center border-t border-slate-50 pt-8">
                     <button 
                      onClick={() => setIsLogin(!isLogin)}
                      className="text-[11px] font-black text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-[0.2em]"
                     >
                       {isLogin ? "No account yet? Start Bidding Today" : "Already have an account? Sign In"}
                     </button>
                  </div>
                )}
                
                {/* Google Login Placeholder as mentioned in your API feature list */}
                {/* <div className="mt-6">
                    <button className="w-full border-2 border-slate-100 p-4 rounded-2xl flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all">
                        <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="google" />
                        Sign in with Google
                    </button>
                </div> */}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}