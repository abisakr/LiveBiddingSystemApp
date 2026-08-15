import React, { useState } from 'react';
import { Mail, Loader2, Send, ArrowLeft, CheckCircle2 } from "lucide-react";

interface ForgotPasswordProps {
  onBack: () => void;
  initialEmail?: string;
}

export default function ForgotPasswordForm({ onBack, initialEmail = "" }: ForgotPasswordProps) {
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const response = await fetch('https://localhost:7060/api/Auth/ForgotPassword', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitted(true);
      } else {
        alert(result.message || "Invalid email address.");
      }
    } catch (error) {
      alert("Network error. Please ensure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center space-y-6 animate-fadeIn py-4">
        <div className="flex justify-center">
          <div className="bg-emerald-100 p-4 rounded-full text-emerald-600">
            <CheckCircle2 size={48} />
          </div>
        </div>
        <div>
          <h3 className="text-xl font-black text-gray-900 uppercase">Check Your Email</h3>
          <p className="text-sm text-gray-500 font-medium mt-2 leading-relaxed">
            We have sent a secure password to <br/>
            <span className="text-slate-900 font-bold">{email}</span>
          </p>
        </div>
        <button
          onClick={onBack}
          className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fadeIn">
      <div className="space-y-2">
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
          Registered Email
        </label>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your registered email"
            className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none font-bold text-gray-700 transition-all"
          />
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <button
          type="submit"
          disabled={loading || !email}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.2em] py-4 rounded-2xl transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <><Send size={18} /> Send Reset Link</>}
        </button>
        
        <button
          type="button"
          onClick={onBack}
          className="w-full py-2 text-[10px] font-black text-gray-400 hover:text-blue-600 uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
        >
          <ArrowLeft size={14} /> Nevermind, I remember it
        </button>
      </div>
    </form>
  );
}