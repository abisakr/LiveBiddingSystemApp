import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { 
  User, Mail, Phone, Lock, 
  MapPin, Loader2, UserPlus, ArrowLeft, 
  Camera, ShoppingBag, Gavel 
} from "lucide-react";

import { toast } from "react-toastify";

// Assuming you update your service to handle FormData
// export const registerUser = async (formData: FormData) => { ... }

export default function RegisterUserForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      FullName: "",
      Email: "",
      PhoneNo: "",
      Address: "",
      Password: "",
      confirmPassword: "",
      Role: "Buyer", // Default Role
      Photo: null as FileList | null,
      Token: "" // Usually for social tokens, keep empty as per curl
    },
    mode: "onTouched"
  });

  const password = watch("Password");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      // Construct Multipart Form Data
      const formData = new FormData();
      formData.append("FullName", data.FullName);
      formData.append("Email", data.Email);
      formData.append("PhoneNo", data.PhoneNo);
      formData.append("Address", data.Address);
      formData.append("Password", data.Password);
      formData.append("Role", data.Role);
      formData.append("Token", data.Token || "");

      if (data.Photo && data.Photo[0]) {
        formData.append("Photo", data.Photo[0]);
      }

      const response = await fetch('https://localhost:7095/api/UserAccount/register', {
        method: 'POST',
        headers: { 'accept': '*/*' }, // Note: Do NOT set Content-Type header manually when using FormData
        body: formData
      });

      if (response.ok) {
        toast.success("Registration successful! Please login.");
        navigate("/");
      } else {
        const errData = await response.json();
        throw new Error(errData.message || "Registration failed");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Connection error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        
        {/* --- HEADER --- */}
        <div className="bg-indigo-600 p-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2 text-indigo-100 mb-6 hover:text-white transition-colors font-black text-xs uppercase tracking-widest"
          >
            <ArrowLeft size={16}/> Back to Marketplace
          </button>
          <div className="flex items-center gap-5">
             <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md border border-white/30">
                <UserPlus size={32} />
             </div>
             <div>
                <h1 className="text-3xl font-black tracking-tighter uppercase italic">Join BidLive</h1>
                <p className="text-indigo-100 font-medium">Create an account to start bidding or selling</p>
             </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-10 space-y-8">
          
          {/* --- ROLE SELECTION --- */}
          <div className="grid grid-cols-2 gap-4">
            <label className={`relative flex items-center justify-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${watch("Role") === "Buyer" ? "border-indigo-600 bg-indigo-50" : "border-slate-100"}`}>
              <input type="radio" {...register("Role")} value="Buyer" className="hidden" />
              <ShoppingBag size={20} className={watch("Role") === "Buyer" ? "text-indigo-600" : "text-slate-400"} />
              <span className={`font-black text-xs uppercase tracking-widest ${watch("Role") === "Buyer" ? "text-indigo-600" : "text-slate-400"}`}>I want to Buy</span>
            </label>
            <label className={`relative flex items-center justify-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${watch("Role") === "Seller" ? "border-emerald-600 bg-emerald-50" : "border-slate-100"}`}>
              <input type="radio" {...register("Role")} value="Seller" className="hidden" />
              <Gavel size={20} className={watch("Role") === "Seller" ? "text-emerald-600" : "text-slate-400"} />
              <span className={`font-black text-xs uppercase tracking-widest ${watch("Role") === "Seller" ? "text-emerald-600" : "text-slate-400"}`}>I want to Sell</span>
            </label>
          </div>

          {/* --- PHOTO UPLOAD --- */}
          <div className="flex flex-col items-center justify-center space-y-4 py-4 border-2 border-dashed border-slate-100 rounded-3xl bg-slate-50/50">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-lg overflow-hidden flex items-center justify-center text-slate-300">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Camera size={32} />
                )}
              </div>
              <input 
                type="file" 
                accept="image/*"
                {...register("Photo")}
                onChange={handleImageChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Upload Profile Picture</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="text"
                  placeholder="e.g. Abiskar Gyawali"
                  {...register("FullName", { required: "Full name is required" })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-slate-700 transition-all focus:border-indigo-500 focus:bg-white"
                />
              </div>
              {errors.FullName && <p className="text-[10px] text-red-500 font-black uppercase ml-1">{errors.FullName.message}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="email"
                  placeholder="name@example.com"
                  {...register("Email", { required: "Email is required" })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-slate-700 transition-all focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Phone No */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="tel"
                  placeholder="98XXXXXXXX"
                  {...register("PhoneNo", { required: "Phone number is required" })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-slate-700 transition-all focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Physical Address</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="text"
                  placeholder="e.g. Olipath"
                  {...register("Address", { required: "Address is required" })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-slate-700 transition-all focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register("Password", { required: "Password is required", minLength: 6 })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-slate-700 transition-all focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register("confirmPassword", {
                    validate: (val) => val === password || "Passwords don't match"
                  })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-slate-700 transition-all focus:border-indigo-500 focus:bg-white"
                />
              </div>
              {errors.confirmPassword && <p className="text-[10px] text-red-500 font-black uppercase ml-1">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-slate-900 text-white py-5 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Synchronizing with Blockchain...
                </>
              ) : (
                'Create Auction Account'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}