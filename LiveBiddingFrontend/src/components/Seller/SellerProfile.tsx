import React, { useState, useEffect } from 'react';
import { 
  Camera, Loader2, CheckCircle, Edit3, X, Save, 
  MapPin, User, Mail, Phone, ShieldCheck, ShoppingBag, 
  Wallet, ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const API_BASE_URL = 'https://localhost:7095';

export default function SellerProfile() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Profile Data from API
  const [profile, setProfile] = useState({
    userId: '',
    name: '',
    email: '',
    address: '',
    phoneNumber: ''
  });

  // Form State for Editing
  const [formData, setFormData] = useState({
    FullName: '',
    PhoneNo: '',
    Address: ''
  });

  useEffect(() => {
    fetchProfile();
  }, [token]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/UserAccount/profile`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'accept': '*/*'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        // Sync edit form
        setFormData({
          FullName: data.name,
          PhoneNo: data.phoneNumber,
          Address: data.address
        });
      }
    } catch (error) {
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const response = await fetch(`${API_BASE_URL}/api/UserAccount/editProfile`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'accept': '*/*'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        toast.success("Profile updated successfully");
        setIsEditModalOpen(false);
        fetchProfile(); // Refresh display
      } else {
        const errorData = await response.json();
        toast.error(errorData[0]?.description || "Update failed");
      }
    } catch (error) {
      toast.error("Connection error");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Retrieving Identity...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn pb-20">
      
      {/* --- PROFILE DISPLAY CARD --- */}
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
        {/* Banner */}
        <div className="h-48 bg-slate-900 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white to-transparent"></div>
        </div>

        <div className="px-10 pb-10">
          <div className="relative -mt-20 flex flex-col md:flex-row items-end gap-8 mb-12">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-44 h-44 bg-white rounded-[2.5rem] p-2 shadow-2xl">
                <div className="w-full h-full bg-slate-100 rounded-[2rem] flex items-center justify-center text-slate-300 overflow-hidden border border-slate-50">
                  <User size={80} />
                </div>
              </div>
              <button className="absolute bottom-4 right-4 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl hover:scale-110 transition-transform">
                <Camera size={20} />
              </button>
            </div>

            <div className="flex-1 mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">{profile.name}</h2>
                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100 flex items-center gap-1">
                  <ShieldCheck size={12} /> Verified Seller
                </span>
              </div>
              <div className="flex items-center gap-4 mt-3">
                 <p className="text-slate-400 font-medium flex items-center gap-2"><Mail size={16} className="text-indigo-500"/> {profile.email}</p>
                 <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
                 <p className="text-slate-400 font-medium flex items-center gap-2"><ShoppingBag size={16} className="text-indigo-500"/> ID: {profile.userId.slice(0,8)}</p>
              </div>
            </div>

            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="mb-4 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-600 transition-all shadow-xl active:scale-95"
            >
              <Edit3 size={16}/> Edit Profile
            </button>
          </div>

          {/* Info Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
               <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                    <MapPin size={16} className="text-indigo-600" /> Registered Shipping Address
                  </h3>
                  <p className="text-2xl font-black text-slate-800 leading-tight">
                    {profile.address || "No address provided."}
                  </p>
                  <p className="text-sm text-slate-400 mt-4 font-medium italic">All auction winnings will be dispatched to this location by default.</p>
               </div>

               <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <Wallet size={24} className="text-indigo-600 mb-4" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bidding Credits</p>
                      <p className="text-3xl font-black text-slate-900 mt-1">$4,250.00</p>
                  </div>
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <ShoppingBag size={24} className="text-emerald-500 mb-4" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Auctions Won</p>
                      <p className="text-3xl font-black text-slate-900 mt-1">12 Items</p>
                  </div>
               </div>
            </div>

            <div className="space-y-6">
                <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-indigo-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] mb-8 opacity-70">Contact Details</h4>
                    <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/10 rounded-2xl"><Phone size={20}/></div>
                            <div>
                                <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest">Direct Line</p>
                                <p className="font-black text-lg">{profile.phoneNumber || "Not Set"}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/10 rounded-2xl"><Mail size={20}/></div>
                            <div className="min-w-0">
                                <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest">Email</p>
                                <p className="font-bold text-sm truncate">{profile.email}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- EDIT MODAL --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-zoomIn">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
              <div className="flex items-center gap-3">
                 <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg"><User size={20}/></div>
                 <h3 className="text-xl font-black text-slate-900 uppercase italic">Update Bidding Identity</h3>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={28}/></button>
            </div>
            
            <form onSubmit={handleUpdate} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
                <input 
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 transition-all" 
                  value={formData.FullName} 
                  onChange={e => setFormData({...formData, FullName: e.target.value})} 
                  required 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                <input 
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 transition-all" 
                  value={formData.PhoneNo} 
                  onChange={e => setFormData({...formData, PhoneNo: e.target.value})} 
                  required 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Shipping Address</label>
                <textarea 
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 h-32 transition-all resize-none" 
                  value={formData.Address} 
                  onChange={e => setFormData({...formData, Address: e.target.value})} 
                  required 
                />
              </div>

              <div className="flex gap-4 pt-4">
                 <button 
                  type="submit" 
                  disabled={isSaving} 
                  className="flex-1 bg-indigo-600 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-900 shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 transition-all disabled:opacity-50"
                 >
                    {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20}/>} 
                    Save Changes
                 </button>
                 <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)} 
                  className="px-8 bg-slate-100 text-slate-500 rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                 >
                   Cancel
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}