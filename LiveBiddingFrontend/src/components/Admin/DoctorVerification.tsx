import React, { useState } from 'react';
import { 
  UserCheck, Search, Mail, Phone, MapPin, X, Info, 
  ShieldCheck, AlertCircle, Award, Briefcase, ChevronRight, 
  UserCircle, FileText, Check, XCircle
} from 'lucide-react';
import type { AdminDoctorItem } from '../../types/auth';
import { setDoctorStatus } from '../../services/authService';
import { toast } from 'react-toastify';

interface Props {
  pendingDoctors: AdminDoctorItem[];
  verifiedDoctors: AdminDoctorItem[];
  rejectedDoctors: AdminDoctorItem[];
  token: string | null;
  onRefresh: () => void;
  API_BASE_URL: string;
}

export default function DoctorVerification({ 
  pendingDoctors, 
  verifiedDoctors, 
  rejectedDoctors, 
  token, 
  onRefresh,
  API_BASE_URL 
}: Props) {
  const [filter, setFilter] = useState<'pending' | 'verified' | 'rejected'>('pending');
  const [selectedDoctor, setSelectedDoctor] = useState<AdminDoctorItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const displayedDoctors = filter === 'pending' 
    ? pendingDoctors 
    : filter === 'verified' 
      ? verifiedDoctors 
      : rejectedDoctors;

  const handleStatusChange = async (doctorId: number, status: 'Verified' | 'Rejected') => {
    if (!token) return;
    const confirmMsg = `Are you sure you want to set this doctor as ${status}?`;
    if (!window.confirm(confirmMsg)) return;

    setIsProcessing(true);
    try {
      await setDoctorStatus(doctorId, status, token);
      toast.success("Doctor status updated successfully");
      onRefresh();
      setSelectedDoctor(null);
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. FILTER HEADER */}
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3">
            <ShieldCheck className="text-purple-600" /> Verification Hub
          </h2>
          <p className="text-gray-500 text-sm font-medium">Review and validate medical practitioner credentials</p>
        </div>

        <div className="flex p-1.5 bg-gray-100 rounded-2xl border border-gray-200">
          {(['pending', 'verified', 'rejected'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === type ? 'bg-white text-purple-600 shadow-md' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* 2. DOCTOR TABLE */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-[10px] font-black uppercase text-gray-400 tracking-widest">
              <tr>
                <th className="px-8 py-5">Practitioner</th>
                <th className="px-8 py-5">Specialization</th>
                <th className="px-8 py-5">Govt. Reg ID</th>
                <th className="px-8 py-5 text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {displayedDoctors.map((doc) => (
                <tr key={doc.doctorId} className="hover:bg-purple-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center font-black text-lg shadow-inner overflow-hidden border-2 border-white">
                         {doc.profilePictureUrl ? (
                            <img src={`${API_BASE_URL}${doc.profilePictureUrl}`} className="h-full w-full object-cover" alt="D" />
                         ) : doc.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{doc.fullName}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">{doc.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-tighter">
                        {doc.specialization}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs font-mono font-bold text-purple-600">{doc.registrationId}</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => setSelectedDoctor(doc)}
                      className="inline-flex items-center gap-1 text-purple-600 font-black text-[10px] uppercase hover:underline tracking-widest transition-all group-hover:gap-2"
                    >
                      Inspect <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {displayedDoctors.length === 0 && (
          <div className="p-20 text-center">
            <UserCircle size={48} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 font-bold uppercase text-xs">No doctors currently in this queue</p>
          </div>
        )}
      </div>

      {/* 3. INSPECTION MODAL */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-zoomIn flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-3">
                 <div className="bg-purple-600 p-2.5 rounded-2xl text-white shadow-lg shadow-purple-200">
                    <Award size={24}/>
                 </div>
                 <div>
                    <h3 className="text-xl font-black text-gray-900 uppercase">Credential Inspection</h3>
                    <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Verifying Professional Status</p>
                 </div>
              </div>
              <button onClick={() => setSelectedDoctor(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500"><X size={28}/></button>
            </div>
            
            {/* Body */}
            <div className="p-10 space-y-8 overflow-y-auto">
              <div className="flex flex-col md:flex-row items-center gap-8 border-b border-gray-100 pb-8">
                 <div className="w-32 h-32 rounded-[2.5rem] bg-purple-50 border-4 border-white shadow-xl overflow-hidden ring-1 ring-purple-100 flex-shrink-0">
                    {selectedDoctor.profilePictureUrl ? (
                        <img src={`${API_BASE_URL}${selectedDoctor.profilePictureUrl}`} className="h-full w-full object-cover" />
                    ) : (
                        <div className="h-full w-full flex items-center justify-center text-5xl font-black text-purple-200">{selectedDoctor.fullName.charAt(0)}</div>
                    )}
                 </div>
                 <div className="text-center md:text-left flex-1">
                    <h4 className="text-3xl font-black text-gray-900 leading-tight">{selectedDoctor.fullName}</h4>
                    <p className="text-purple-600 font-black uppercase text-xs tracking-[0.2em] mt-1">{selectedDoctor.specialization}</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 bg-gray-50 px-3 py-1 rounded-full border">
                            <Mail size={12}/> {selectedDoctor.email}
                        </span>
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 bg-gray-50 px-3 py-1 rounded-full border">
                            <Phone size={12}/> {selectedDoctor.phoneNumber}
                        </span>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Academic/Professional Section */}
                <div className="space-y-4">
                    <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <FileText size={14}/> Background Check
                    </h5>
                    <div className="space-y-3">
                        <div className="bg-gray-50 p-5 rounded-[1.5rem] border border-gray-100">
                            <p className="text-[10px] font-black text-purple-400 uppercase mb-1">Medical Degree</p>
                            <p className="font-bold text-gray-800">{selectedDoctor.degree}</p>
                        </div>
                        <div className="bg-gray-50 p-5 rounded-[1.5rem] border border-gray-100 flex items-center gap-4">
                            <div className="bg-white p-2 rounded-xl text-purple-600 shadow-sm"><Briefcase size={20}/></div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase">Clinical Experience</p>
                                <p className="font-black text-xl text-gray-800">{selectedDoctor.experience} <span className="text-xs">Years</span></p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Location Section */}
                <div className="space-y-4">
                    <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <MapPin size={14}/> Workplace Information
                    </h5>
                    <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-100 h-full">
                        <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-2">Verified Clinic Address</p>
                        <p className="text-lg font-bold leading-relaxed">{selectedDoctor.clinicAddress}</p>
                        <p className="mt-6 text-[10px] font-mono text-blue-200">REGISTRATION: {selectedDoctor.registrationId}</p>
                    </div>
                </div>
              </div>
            </div>
            
            {/* Actions Footer */}
            <div className="p-8 bg-gray-50/50 border-t flex flex-col sm:flex-row gap-4 justify-center">
               {filter === 'pending' && (
                 <>
                    <button 
                      onClick={() => handleStatusChange(selectedDoctor.doctorId, 'Verified')}
                      disabled={isProcessing}
                      className="flex-1 max-w-[200px] flex items-center justify-center gap-2 px-8 py-3 bg-green-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-100 active:scale-95"
                    >
                      <Check size={16}/> Approve
                    </button>
                    <button 
                      onClick={() => handleStatusChange(selectedDoctor.doctorId, 'Rejected')}
                      disabled={isProcessing}
                      className="flex-1 max-w-[200px] flex items-center justify-center gap-2 px-8 py-3 bg-red-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-100 active:scale-95"
                    >
                      <XCircle size={16}/> Reject
                    </button>
                 </>
               )}
               <button 
                 onClick={() => setSelectedDoctor(null)}
                 className="px-8 py-3 bg-gray-200 text-gray-700 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-300 transition-all active:scale-95"
               >
                 Close Inspector
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}