import React, { useState } from 'react';
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { 
  Lock, 
  Loader2,
  UserCircle,
  LogIn,
  Mail
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { LoginUser } from "../../services/authService";
import ForgotPasswordForm from '../shared/ForgotPasswordForm';
import { toast } from 'react-toastify';
import type { LoginRequest } from '../../types/auth';

export default function BuyerLogin() {
  const {
    register,
    handleSubmit,
    getValues, // Added getValues so ForgotPasswordForm works
    formState: { errors }
  } = useForm<LoginRequest>();
  
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isForgotMode, setIsForgotMode] = useState(false);

  
const onSubmit = async (formValues: LoginRequest) => {
  setLoading(true);

  try {
    const loginPayload = {
      email: formValues.email,
      password: formValues.password,
      role: "Buyer",
    };

    const response = await LoginUser(loginPayload);

    login(
      {
        id: "buyer-" + Date.now(),
        firstName: "Buyer",
        lastName: "User",
        email: formValues.email,
        phone: "",
        role: "buyer",
      },
      response.token
    );

    toast.success("Login successful!");
    navigate("/buyer-dashboard");
  } catch (error: any) {
    toast.error(error?.message || "Invalid email or password.");
  } finally {
    setLoading(false);
  }
};

      
  const handleGoogleLogin = () => {
    window.location.href = "https://localhost:7095/api/auth/google-login";
  };

  if (isForgotMode) {
    return (
      <ForgotPasswordForm 
        onBack={() => setIsForgotMode(false)} 
        initialEmail={getValues("email")} 
      />
    );
  }

  return (
    <div className="w-full animate-fadeIn">
      {/* --- HEADER --- */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center bg-emerald-100 p-4 rounded-3xl text-emerald-600 mb-4 shadow-inner">
           <UserCircle size={32} />
        </div>
        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Buyer Portal</h1>
        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Authentic Buyer Login</p>
      </div>

       <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* --- EMAIL --- */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="name@example.com"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: "Invalid email address"
                }
              })}
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl outline-none font-bold text-gray-700 transition-all ${
                errors.email ? "border-red-400 focus:bg-red-50" : "border-transparent focus:border-blue-500 focus:bg-white"
              }`}
            />
          </div>
          {errors.email && <p className="text-[10px] text-red-500 font-black uppercase ml-1">{errors.email.message}</p>}
        </div>

        {/* --- PASSWORD --- */}
        <div className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Security Password</label>
             <button 
            type="button" 
            onClick={() => setIsForgotMode(true)}
            className="text-[9px] font-black text-blue-500 uppercase tracking-widest hover:underline"
          >
            Forgot?
          </button>
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="password"
              placeholder="••••••••"
              {...register("password", { required: "Password is required" })}
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl outline-none font-bold text-gray-700 transition-all ${
                errors.password ? "border-red-400 focus:bg-red-50" : "border-transparent focus:border-blue-500 focus:bg-white"
              }`}
            />
          </div>
          {errors.password && <p className="text-[10px] text-red-500 font-black uppercase ml-1">{errors.password.message}</p>}
        </div>

        {/* --- SUBMIT --- */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.2em] py-4 rounded-2xl transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 mt-2"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <><LogIn size={18} /> Login</>}
        </button>
      </form>

      {/* --- DIVIDER --- */}
      <div className="flex items-center my-8">
        <div className="flex grow border-t border-gray-100"></div>
        <span className="mx-4 text-[10px] font-black text-gray-300 uppercase tracking-widest">Social Login</span>
        <div className="flex grow border-t border-gray-100"></div>
      </div>

      {/* --- GOOGLE LOGIN --- */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-3 border-2 border-gray-100 bg-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-600 hover:bg-gray-50 hover:border-gray-200 transition-all active:scale-95 shadow-sm"
      >
        <img
          src="https://www.svgrepo.com/show/475656/google-color.svg"
          alt="Google"
          className="w-5 h-5"
        />
        Continue with Google
      </button>
    </div>
  );
}