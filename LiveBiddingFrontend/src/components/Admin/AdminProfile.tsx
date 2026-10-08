import React, { useState, useEffect } from 'react';
import { Loader2, ShieldCheck, Mail, Phone, Lock, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const API_BASE_URL = 'https://localhost:7095';

export default function AdminProfile() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/AdminAccount/profile`, { 
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (data.isSuccess) {
          setProfile(data.data);
        } else {
          toast.error(data.message || "Failed to load admin profile");
        }
      } catch (error) {
        toast.error("Connection error");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-purple-600">
        <Loader2 className="animate-spin mb-4" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="h-40 bg-purple-900 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #a855f7 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white to-transparent"></div>
        </div>

        <div className="px-10 pb-10">
          <div className="relative -mt-16 flex flex-col md:flex-row items-end gap-6 mb-10">
            <div className="w-32 h-32 bg-white rounded-[2rem] p-2 shadow-2xl">
              <div className="w-full h-full bg-purple-100 rounded-[1.5rem] flex items-center justify-center text-purple-600 overflow-hidden">
                <User size={50} />
              </div>
            </div>

            <div className="flex-1 pb-2">
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{profile?.name || "System Admin"}</h2>
                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border border-purple-200">
                  <ShieldCheck size={14} /> Root Access
                </span>
              </div>
              <p className="text-slate-400 font-medium text-sm mt-1 tracking-wide">  </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex items-center gap-5">
              <div className="p-4 bg-white rounded-2xl shadow-sm text-purple-600"><Mail size={24}/></div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Admin Email</p>
                <p className="font-bold text-slate-800 text-lg">{profile?.email || "Not Set"}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex items-center gap-5">
              <div className="p-4 bg-white rounded-2xl shadow-sm text-purple-600"><Phone size={24}/></div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Direct Line</p>
                <p className="font-bold text-slate-800 text-lg">{profile?.phoneNumber || "Not Set"}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 bg-purple-50 p-6 rounded-[2rem] border border-purple-100 flex items-start gap-4">
            <Lock className="text-purple-600 shrink-0 mt-1" size={24} />
            <div>
              <h4 className="text-sm font-black text-purple-900 uppercase tracking-widest mb-1">High Security Area</h4>
              <p className="text-xs text-purple-600 font-medium leading-relaxed">
                As a system administrator, all your actions are logged. Do not share your credentials. Profile updates must be routed through the master database controller.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}