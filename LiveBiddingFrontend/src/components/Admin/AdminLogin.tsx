import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAdminProfile } from '../../services/authService';
import { Loader2, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('https://localhost:7060/api/Auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.message || 'Invalid admin credentials');
      }

      const data = await response.json();
      const token = data?.data ?? data?.token ?? data;

      if (typeof token !== 'string' || !token.trim()) {
        throw new Error('Authentication token missing');
      }

      // Fetch full admin details using the token
      const profile = await getAdminProfile(token);

      login(
        {
          id: profile.userId,
          firstName: profile.fullName.split(' ')[0] || 'Admin',
          lastName: profile.fullName.split(' ').slice(1).join(' ') || 'User',
          email: profile.email,
          phone: '',
          role: 'admin',
          profileImage: profile.profilePictureUrl,
        },
        token
      );
      toast.success("Login successful!");
      navigate('/admin-dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full animate-fadeIn">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center bg-purple-100 p-4 rounded-3xl text-purple-600 mb-4 shadow-inner">
          <ShieldCheck size={32} />
        </div>
        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Admin Access</h1>
        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Authorized Personnel Only</p>
      </div>

      {/* {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-xs font-bold mb-6 flex items-center gap-2">
          <Lock size={14} /> {error}
        </div>
      )} */}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Admin Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-purple-500 focus:bg-white outline-none font-bold text-gray-700 transition-all"
              placeholder="admin@health.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Security Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-purple-500 focus:bg-white outline-none font-bold text-gray-700 transition-all"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black uppercase tracking-[0.2em] py-4 rounded-2xl transition-all shadow-xl shadow-purple-100 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Verifying...
            </>
          ) : (
           <><LogIn size={18} /> Login</>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-gray-50 text-center">
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">
          System monitoring and security logging <br/> is active for this session.
        </p>
      </div>
    </div>
  );
}