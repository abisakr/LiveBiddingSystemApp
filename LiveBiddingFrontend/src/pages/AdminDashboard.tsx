import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  Stethoscope,
  Library,
  MessageSquare,
  Activity,
  LogOut,
  Bell,
  Loader2,
  Clock,
  TrendingUp,
  Award,
  BookOpen
} from 'lucide-react';

// Services
import {
  getAdminDashboard,
  getAdminPendingDoctors,
  getAdminVerifiedDoctors,
  getAdminRejectedDoctors,
  getAllPatients,
  getAllFeedbacks,
  getXRayHistory,
  getAdminProfile,
  getBlogCategories,
  getSpecializations,
} from '../services/authService';

// Components
import FeedbackManagement from '../components/Admin/FeedbackManagement';
import SpecializationManagement from '../components/Admin/SpecializationManagement';
import CategoryManagement from '../components/Admin/CategoryManagement';
import PatientManagement from '../components/Admin/PatientManagement';
import DoctorVerification from '../components/Admin/DoctorVerification';
import XrayHistory from '../components/shared/XrayHistory';
import NotificationCenter from '../components/shared/NotificationCenter';

// Types
import type {
  AdminDashboardStats,
  AdminDoctorItem,
  AdminPatient,
  AdminFeedback,
  AdminProfile,
  BlogCategory,
  Specialization,
} from '../types/auth';

type AdminTab = 'overview' | 'doctors' | 'patients' | 'specialization' | 'categories' | 'feedback' | 'reports' | 'notifications';

const API_BASE_URL = "https://localhost:7060";

export default function AdminDashboard() {
  const { logout, token } = useAuth();
  const navigate = useNavigate();
  
  // UI States
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Data States
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [pendingDoctors, setPendingDoctors] = useState<AdminDoctorItem[]>([]);
  const [verifiedDoctors, setVerifiedDoctors] = useState<AdminDoctorItem[]>([]);
  const [rejectedDoctors, setRejectedDoctors] = useState<AdminDoctorItem[]>([]);
  const [patients, setPatients] = useState<AdminPatient[]>([]);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [feedbacks, setFeedbacks] = useState<AdminFeedback[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([]);

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    setError(null);
    setLoading(true);

    try {
      const [
        dashboardStats, pending, verified, rejected, 
        patientsList, categories, specs, fbacks, profile
      ] = await Promise.all([
        getAdminDashboard(token),
        getAdminPendingDoctors(token),
        getAdminVerifiedDoctors(token),
        getAdminRejectedDoctors(token),
        getAllPatients(token),
        getBlogCategories(token),
        getSpecializations(token),
        getAllFeedbacks(token),
        getAdminProfile(token),
      ]);

      setStats(dashboardStats);
      setPendingDoctors(pending || []);
      setVerifiedDoctors(verified || []);
      setRejectedDoctors(rejected || []);
      setPatients(patientsList || []);
      setBlogCategories(categories || []);
      setSpecializations(specs || []);
      setFeedbacks(fbacks || []);
      setAdminProfile(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAdminData();
  }, [token, loadAdminData]);

  const handleLogout = () => {
    logout();
    navigate('/adminlogin');
  };

  const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white p-7 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${color} transition-transform group-hover:scale-110`}>
          <Icon size={24} />
        </div>
        <TrendingUp size={16} className="text-gray-300" />
      </div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{title}</p>
      <h3 className="text-3xl font-black text-gray-900 mt-1">{value}</h3>
      <p className="text-[10px] font-bold text-gray-400 mt-2 italic">{sub}</p>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans">
      {/* 1. SIDEBAR */}
      <aside className="w-72 bg-purple-700 text-white shadow-2xl flex flex-col z-30">
        <div className="p-8 border-b border-purple-600">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-purple-700 font-black shadow-lg">AD</div>
             <div>
                <h1 className="text-xl font-black tracking-tighter">Mero Admin</h1>
                <p className="text-purple-300 text-[9px] font-bold uppercase tracking-[0.2em]">Medical Authority</p>
             </div>
          </div>
        </div>

        <nav className="mt-8 flex-1 px-4 space-y-2 overflow-y-auto">
          {[
            { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={20}/> },
            { id: 'doctors', label: 'Verifications', icon: <ShieldCheck size={20}/> },
            { id: 'patients', label: 'Patients', icon: <Users size={20}/> },
            { id: 'specialization', label: 'Specialties', icon: <Stethoscope size={20}/> },
            { id: 'categories', label: 'Blog Settings', icon: <Library size={20}/> },
            { id: 'feedback', label: 'User Feedback', icon: <MessageSquare size={20}/> },
            { id: 'reports', label: 'AI Diagnostic History', icon: <Activity size={20}/> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as AdminTab)}
              className={`w-full text-left px-5 py-3.5 flex items-center gap-4 rounded-2xl transition-all ${
                activeTab === item.id 
                ? 'bg-white text-purple-700 font-black shadow-xl scale-[1.02]' 
                : 'hover:bg-purple-600 text-purple-100 font-bold'
              }`}
            >
              {item.icon}
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-purple-600">
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center gap-3 px-6 py-4 bg-red-500/10 hover:bg-red-500 text-white rounded-2xl transition-all border border-red-500/20 font-black text-xs uppercase tracking-widest"
          >
            <LogOut size={18}/> Sign Out
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* TOP BAR */}
        <header className="bg-white border-b border-gray-100 p-5 px-10 flex justify-between items-center sticky top-0 z-20">
          <div>
            <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">
              {activeTab === 'overview' ? 'Administration Dashboard' : `${activeTab} Management`}
            </h2>
            <div className="flex items-center gap-2 mt-0.5 text-gray-400">
               <Clock size={12} />
               <span className="text-[10px] font-bold uppercase tracking-tighter">{new Date().toDateString()}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            {/* NOTIFICATION BELL */}
            <button 
              onClick={() => setActiveTab('notifications')}
              className={`relative p-3 rounded-2xl transition-all ${activeTab === 'notifications' ? 'bg-purple-50 text-purple-600' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center border-2 border-white font-black shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* ADMIN PROFILE INFO */}
            <div className="flex items-center gap-4 pl-6 border-l border-gray-100">
               <div className="text-right hidden sm:block">
                  <p className="text-sm font-black text-gray-900">{adminProfile?.fullName || 'Root Admin'}</p>
                  <p className="text-[9px] font-black text-purple-600 uppercase tracking-[0.2em]">{adminProfile?.email}</p>
               </div>
               <div className="h-12 w-12 rounded-2xl bg-purple-100 border-2 border-white shadow-md flex items-center justify-center text-purple-700 font-black text-lg overflow-hidden">
                  {adminProfile?.profilePictureUrl ? (
                    <img src={adminProfile.profilePictureUrl} className="h-full w-full object-cover" alt="Admin" />
                  ) : adminProfile?.fullName?.charAt(0)}
               </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-10">
          <div className="max-w-7xl mx-auto">
            
            {loading && (
              <div className="mb-8 flex items-center gap-3 bg-purple-50 text-purple-700 p-4 rounded-2xl border border-purple-100 animate-pulse font-black text-xs uppercase tracking-widest justify-center">
                <Loader2 className="animate-spin" size={16} /> Connecting to Secure Server...
              </div>
            )}

            {error && (
              <div className="mb-8 bg-red-50 text-red-600 p-5 rounded-[2rem] border border-red-100 flex items-center gap-3 font-bold">
                 <AlertCircle size={20} /> System Error: {error}
              </div>
            )}

            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-10 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  <StatCard title="Total Doctors" value={stats?.totalDoctors ?? 0} sub="Verified & Operating" icon={Award} color="bg-purple-50 text-purple-600" />
                  <StatCard title="Active Patients" value={stats?.totalPatients ?? 0} sub="User Base" icon={Users} color="bg-blue-50 text-blue-600" />
                  <StatCard title="AI Diagnostic Scans" value={stats?.totalPneumoniaChecked ?? 0} sub="Radiology Usage" icon={Activity} color="bg-orange-50 text-orange-600" />
                  <StatCard title="Medical Articles" value={stats?.totalDoctorBlogs ?? 0} sub="Clinical Feed" icon={BookOpen} color="bg-emerald-50 text-emerald-600" />
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-black text-gray-900 mb-6 uppercase tracking-tight flex items-center gap-2">
                       <ShieldCheck className="text-purple-600" size={20}/> Verification Summary
                    </h3>
                    <div className="space-y-4">
                       <div className="flex justify-between items-center p-5 bg-gray-50 rounded-2xl border border-gray-100">
                          <span className="font-bold text-gray-600">Pending Review</span>
                          <span className="text-xl font-black text-purple-600">{pendingDoctors?.length ?? 0}</span>
                       </div>
                       <div className="flex justify-between items-center p-5 bg-gray-50 rounded-2xl border border-gray-100">
                          <span className="font-bold text-gray-600">Verified Practitioners</span>
                          <span className="text-xl font-black text-green-600">{verifiedDoctors?.length ?? 0}</span>
                       </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-800 to-indigo-900 p-10 rounded-[2.5rem] text-white shadow-2xl shadow-purple-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-20 -mt-20 blur-2xl"></div>
                    <h3 className="text-2xl font-black mb-4 leading-tight">System Infrastructure</h3>
                    <p className="text-purple-200 font-medium mb-8 text-sm">Managing {specializations.length} specializations and {blogCategories.length} article categories.</p>
                    <button onClick={() => setActiveTab('specialization')} className="bg-white text-purple-900 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-purple-50 transition-all shadow-lg active:scale-95">
                      Configure Backend Data
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* MODULAR TAB COMPONENTS */}
            {activeTab === 'doctors' && (
              <DoctorVerification pendingDoctors={pendingDoctors} verifiedDoctors={verifiedDoctors} rejectedDoctors={rejectedDoctors} token={token} onRefresh={loadAdminData} API_BASE_URL={API_BASE_URL} />
            )}

            {activeTab === 'patients' && (
              <PatientManagement patients={patients} API_BASE_URL={API_BASE_URL} />
            )}

            {activeTab === 'feedback' && (
              <FeedbackManagement feedbacks={feedbacks} />
            )}

            {activeTab === 'specialization' && (
              <SpecializationManagement specializations={specializations} token={token} onRefresh={loadAdminData} />
            )}

            {activeTab === 'categories' && (
              <CategoryManagement categories={blogCategories} token={token} onRefresh={loadAdminData} />
            )}

            {activeTab === 'reports' && (
              <XrayHistory /> 
            )}

            {activeTab === 'notifications' && (
              <div className="animate-fadeIn">
                 <div className="mb-8">
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">System Notifications</h2>
                    <p className="text-gray-400 font-medium mt-1">Broadcasts and activity logs from the medical network</p>
                 </div>
                 <NotificationCenter setUnreadCount={setUnreadCount} />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}