import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

 
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    // Include Admin role in the request payload
    const loginPayload = {
      email: email.trim(),
      password: password,
      role: "Admin",
    };

    const loginResponse = await fetch(
      "https://localhost:7095/api/AdminAccount/adminLogin",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginPayload),
      }
    );

    if (!loginResponse.ok) {
      const errorBody = await loginResponse.json().catch(() => null);

      let errorMessage =
        errorBody?.message ||
        errorBody?.title ||
        "Invalid admin credentials";

      if (errorBody?.errors) {
        const firstErrorKey = Object.keys(errorBody.errors)[0];
        errorMessage =
          errorBody.errors[firstErrorKey]?.[0] || errorMessage;
      }

      throw new Error(errorMessage);
    }

    const loginData = await loginResponse.json();

    const token =
      loginData?.data?.token ??
      loginData?.data?.Token ??
      loginData?.token ??
      loginData?.Token ??
      loginData?.data ??
      loginData;

    if (typeof token !== "string" || !token.trim()) {
      throw new Error("Authentication token missing");
    }

    let adminName = "System Admin";
    let adminId = "";
    let adminPhone = "";

    try {
      const profileResponse = await fetch(
        "https://localhost:7095/api/Admin/profile",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (profileResponse.ok) {
        const rawText = await profileResponse.text();

        if (rawText.trim()) {
          const profileJson = JSON.parse(rawText);
          const profile = profileJson?.data || profileJson;

          adminName =
            profile?.name ||
            profile?.fullName ||
            "System Admin";

          adminId = String(profile?.userId || "");
          adminPhone = profile?.phoneNumber || "";
        }
      }
    } catch (profileError) {
      console.warn("Could not load admin profile:", profileError);
    }

    login(
      {
        id: adminId,
        firstName: adminName.split(" ")[0],
        lastName:
          adminName.split(" ").slice(1).join(" ") || "",
        email: email.trim(),
        phone: adminPhone,
        role: "admin",
        profileImage: "",
      },
      token
    );

    toast.success("Admin login successful!");
    navigate("/admin-dashboard", { replace: true });

  } catch (err) {
    toast.error(
      err instanceof Error
        ? err.message
        : "Login failed. Please try again."
    );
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
              placeholder="admin@admin.com"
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