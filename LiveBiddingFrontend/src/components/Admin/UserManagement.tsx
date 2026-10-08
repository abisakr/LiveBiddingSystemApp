import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, ShieldCheck, Mail, Phone, MapPin, Wallet, ShoppingBag, User, Search, X, ChevronRight, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const API_BASE_URL = 'https://localhost:7095';

export default function UserManagement() {
  const { token } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'Buyer' | 'Seller'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // State to hold the user selected for the detail modal
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/AdminAccount/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      
      if (result.isSuccess) {
        setUsers(result.data || []);
      } else {
        toast.error(result.message || "Failed to load users");
      }
    } catch (error) {
      toast.error("Network error while fetching users");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter users by role and search query
  const filteredUsers = users.filter(user => {
    const matchesRole = filter === 'All' || user.role === filter;
    const matchesSearch = (user.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
                          (user.email?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-purple-600">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading User Database...</p>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn relative">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        
        {/* Search Bar */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-2xl focus:border-purple-500 outline-none font-bold text-slate-700 transition-all shadow-sm"
          />
        </div>

        {/* Role Filters */}
        <div className="flex bg-white rounded-2xl p-1.5 shadow-sm border border-slate-100">
          {['All', 'Buyer', 'Seller'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab as any)}
              className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                filter === tab 
                ? 'bg-purple-600 text-white shadow-md' 
                : 'text-slate-400 hover:bg-slate-50'
              }`}
            >
              {tab}s
            </button>
          ))}
        </div>
      </div>

      {/* Users LIST View */}
      {filteredUsers.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2rem] p-20 text-center">
          <Users size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-black text-slate-700 uppercase">No Users Found</h3>
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-6 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <div className="col-span-5 md:col-span-4">User Identity</div>
            <div className="col-span-4 hidden md:block">Contact Info</div>
            <div className="col-span-5 md:col-span-3">Role / Status</div>
            <div className="col-span-2 md:col-span-1 text-right">Action</div>
          </div>
          
          <div className="divide-y divide-slate-50">
            {filteredUsers.map((user, index) => (
              <div 
                key={index} 
                onClick={() => setSelectedUser(user)}
                className="grid grid-cols-12 gap-4 p-5 items-center hover:bg-slate-50 cursor-pointer transition-colors group"
              >
                {/* Column 1: Identity */}
                <div className="col-span-5 md:col-span-4 flex items-center gap-4 pl-2">
                  <div className="w-12 h-12 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-purple-50 group-hover:text-purple-600 group-hover:border-purple-200 transition-colors shadow-sm">
                    <User size={20} />
                  </div>
                  <div className="truncate">
                    <p className="font-bold text-slate-900 truncate">{user.name || "Unknown User"}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">ID: {user.userId.slice(0,8)}</p>
                  </div>
                </div>

                {/* Column 2: Contact */}
                <div className="col-span-4 hidden md:block truncate">
                  <p className="text-sm text-slate-700 font-medium flex items-center gap-2 truncate"><Mail size={14} className="text-slate-400"/> {user.email}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-2 mt-1"><Phone size={14}/> {user.phoneNumber || 'No phone'}</p>
                </div>

                {/* Column 3: Role */}
                <div className="col-span-5 md:col-span-3 flex items-center">
                  <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-1.5 w-max ${
                    user.role === 'Seller' 
                    ? 'bg-indigo-50 text-indigo-600 border-indigo-100' 
                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                  }`}>
                    <CheckCircle2 size={14} /> {user.role}
                  </span>
                </div>

                {/* Column 4: Action */}
                <div className="col-span-2 md:col-span-1 flex justify-end pr-2">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-slate-300 bg-white border border-slate-100 group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-600 group-hover:shadow-md transition-all shadow-sm">
                    <ChevronRight size={20} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================
          REDESIGNED COMFORTABLE DETAIL MODAL 
      ========================================= */}
      {selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
          
          <div className="bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl overflow-hidden animate-zoomIn relative flex flex-col max-h-[95vh]">
            
            {/* Close Button - Floating above the banner */}
            <button 
              onClick={() => setSelectedUser(null)} 
              className="absolute top-6 right-6 z-20 p-3 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full text-white transition-all shadow-lg"
            >
              <X size={20} strokeWidth={3} />
            </button>

            {/* Dynamic Beautiful Banner */}
            <div className={`h-48 relative shrink-0 ${
              selectedUser.role === 'Seller' 
                ? 'bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-900' 
                : 'bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-800'
            }`}>
              <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: 'radial-gradient(circle, #ffffff 2px, transparent 2px)', backgroundSize: '24px 24px' }}></div>
              <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white to-transparent"></div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto pb-10 px-6 sm:px-12">
              
              {/* Profile Header (Centered) */}
              <div className="flex flex-col items-center -mt-20 relative z-10 mb-10">
                <div className="w-40 h-40 bg-white rounded-[2.5rem] p-2.5 shadow-xl mb-5">
                  <div className={`w-full h-full rounded-[2rem] flex items-center justify-center text-white ${
                     selectedUser.role === 'Seller' ? 'bg-indigo-100 text-indigo-500' : 'bg-emerald-100 text-emerald-500'
                  }`}>
                    <User size={64} />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                    {selectedUser.name || "Unknown User"}
                  </h2>
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                      ID: {selectedUser.userId.split('-')[0]}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-1.5 shadow-sm ${
                      selectedUser.role === 'Seller' 
                      ? 'bg-indigo-50 text-indigo-600 border-indigo-100' 
                      : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                    }`}>
                      <ShieldCheck size={14} /> Verified {selectedUser.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left Column: Contact Details */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 mb-4">Contact Information</h4>
                  
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-400 shrink-0">
                      <Mail size={20} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Email Address</p>
                      <p className="font-bold text-slate-800 truncate text-sm sm:text-base">{selectedUser.email}</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-400 shrink-0">
                      <Phone size={20} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Phone Number</p>
                      <p className="font-bold text-slate-800 truncate text-sm sm:text-base">{selectedUser.phoneNumber || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-400 shrink-0">
                      <MapPin size={20} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Registered Address</p>
                      <p className="font-bold text-slate-800 truncate text-sm sm:text-base">{selectedUser.address || 'No address set'}</p>
                    </div>
                  </div>
                </div>

                {/* Right Column: Platform Statistics */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 mb-4">Platform Activity</h4>
                  
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all h-[calc(50%-0.5rem)] flex flex-col justify-center relative overflow-hidden group">
                    <div className="absolute right-0 top-0 w-32 h-32 bg-purple-50 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150"></div>
                    <div className="relative z-10">
                      <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                        <Wallet size={24} />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Available Credits</p>
                      <p className="font-black text-3xl text-slate-900 mt-1">$4,250.00</p>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all h-[calc(50%-0.5rem)] flex flex-col justify-center relative overflow-hidden group">
                     <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150"></div>
                     <div className="relative z-10">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                        <ShoppingBag size={24} />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {selectedUser.role === 'Seller' ? 'Auctions Created' : 'Auctions Won'}
                      </p>
                      <p className="font-black text-3xl text-slate-900 mt-1">12 Items</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}