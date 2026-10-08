import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  LogOut,
  Bell,
  Clock,
  TrendingUp,
  PackageSearch,
  User,
  Gavel,
  CheckCircle
} from 'lucide-react';
import ItemApprovalManagement from '../components/Admin/ItemApprovalManagement';
import AdminProfile from '../components/Admin/AdminProfile';
import UserManagement from '../components/Admin/UserManagement';

type AdminTab = 'overview' | 'approvals' | 'users' | 'profile';

// Moved StatCard OUTSIDE the main component to prevent unnecessary re-renders
const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
  <div className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${color} transition-transform group-hover:scale-110`}>
        <Icon size={24} />
      </div>
      <TrendingUp size={16} className="text-slate-300" />
    </div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
    <h3 className="text-3xl font-black text-slate-900 mt-1">{value}</h3>
    <p className="text-[10px] font-bold text-slate-400 mt-2 italic">{sub}</p>
  </div>
);

export default function AdminDashboard() {
  const { logout, token } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // State to hold the dynamic dashboard numbers
  const [dashboardStats, setDashboardStats] = useState({
    totalBuyers: 0,
    totalSellers: 0,
    totalPendingItems: 0,
    totalApprovedItems: 0,
    totalRejectedItems: 0,
    totalRunningAuctions: 0
  });

  // Fetch the stats when the component loads or when returning to the overview tab
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('https://localhost:7095/api/AdminAccount/dashboard-stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();
        
        if (result.isSuccess) {
          // We use || to support both camelCase and PascalCase depending on your JSON serializer
          setDashboardStats({
            totalBuyers: result.data.totalBuyers || result.data.TotalBuyers || 0,
            totalSellers: result.data.totalSellers || result.data.TotalSellers || 0,
            totalPendingItems: result.data.totalPendingItems || result.data.TotalPendingItems || 0,
            totalApprovedItems: result.data.totalApprovedItems || result.data.TotalApprovedItems || 0,
            totalRejectedItems: result.data.totalRejectedItems || result.data.TotalRejectedItems || 0,
            totalRunningAuctions: result.data.totalRunningAuctions || result.data.TotalRunningAuctions || 0,
          });
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    };

    if (activeTab === 'overview') {
      fetchStats();
    }
  }, [activeTab, token]);

  const handleLogout = () => {
    logout();
    navigate('/adminlogin');
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans">
      {/* 1. SIDEBAR */}
      <aside className="w-72 bg-slate-900 text-white shadow-2xl flex flex-col z-30">
        <div className="p-8 border-b border-slate-800">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-purple-500/30">AD</div>
             <div>
                <h1 className="text-xl font-black tracking-tighter">System Admin</h1>
                <p className="text-purple-400 text-[9px] font-bold uppercase tracking-[0.2em]">Live Bidding Core</p>
             </div>
          </div>
        </div>

        <nav className="mt-8 flex-1 px-4 space-y-2 overflow-y-auto">
          {[
            { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={20}/> },
            { id: 'approvals', label: 'Item Approvals', icon: <PackageSearch size={20}/> },
            { id: 'users', label: 'User Management', icon: <Users size={20}/> },
            { id: 'profile', label: 'Admin Profile', icon: <User size={20}/> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as AdminTab)}
              className={`w-full text-left px-5 py-3.5 flex items-center gap-4 rounded-2xl transition-all ${
                activeTab === item.id 
                ? 'bg-purple-600 text-white font-black shadow-xl shadow-purple-600/20 scale-[1.02]' 
                : 'hover:bg-slate-800 text-slate-400 font-bold'
              }`}
            >
              {item.icon}
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800">
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center gap-3 px-6 py-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl transition-all font-black text-xs uppercase tracking-widest"
          >
            <LogOut size={18}/> Sign Out
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* TOP BAR */}
        <header className="bg-white border-b border-slate-100 p-5 px-10 flex justify-between items-center sticky top-0 z-20">
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              {activeTab.replace('-', ' ')}
            </h2>
            <div className="flex items-center gap-2 mt-0.5 text-slate-400">
               <Clock size={12} />
               <span className="text-[10px] font-bold uppercase tracking-tighter">{new Date().toDateString()}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="relative p-3 rounded-2xl bg-slate-50 text-slate-400 hover:bg-slate-100 transition-all">
              <Bell size={22} />
              {dashboardStats.totalPendingItems > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-10">
          <div className="max-w-7xl mx-auto">
            
            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-10 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  
                  {/* Dynamic Stat Cards */}
                  <StatCard 
                    title="Active Auctions" 
                    value={dashboardStats.totalRunningAuctions} 
                    sub="Live on platform" 
                    icon={Gavel} 
                    color="bg-purple-50 text-purple-600" 
                  />
                  <StatCard 
                    title="Pending Items" 
                    value={dashboardStats.totalPendingItems} 
                    sub="Requires Approval" 
                    icon={PackageSearch} 
                    color="bg-orange-50 text-orange-600" 
                  />
                  <StatCard 
                    title="Total Users" 
                    value={dashboardStats.totalBuyers + dashboardStats.totalSellers} 
                    sub={`${dashboardStats.totalBuyers} Buyers | ${dashboardStats.totalSellers} Sellers`} 
                    icon={Users} 
                    color="bg-blue-50 text-blue-600" 
                  />
                  <StatCard 
                    title="Approved Items" 
                    value={dashboardStats.totalApprovedItems} 
                    sub="Ready for auction" 
                    icon={CheckCircle} 
                    color="bg-emerald-50 text-emerald-600" 
                  />
                  
                </div>
              </div>
            )}

            {/* TAB: ITEM APPROVALS */}
            {activeTab === 'approvals' && <ItemApprovalManagement />}

            {/* TAB: ADMIN PROFILE */}
            {activeTab === 'profile' && <AdminProfile />}
            {/* TAB: USERS */}
            {activeTab === 'users' && <UserManagement />}

           

          </div>
        </main>
      </div>
    </div>
  );
}