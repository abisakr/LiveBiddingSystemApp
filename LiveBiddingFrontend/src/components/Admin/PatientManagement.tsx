import React, { useState } from 'react';
import { 
  User, Search, Mail, Phone, Calendar, 
  MapPin, X, Info, Users, ChevronRight, 
  Venus, Mars, UserCircle
} from 'lucide-react';
import type { AdminPatient } from '../../types/auth';

interface Props {
  patients: AdminPatient[];
  API_BASE_URL: string;
}

export default function PatientManagement({ patients, API_BASE_URL }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<AdminPatient | null>(null);

  // Helper: Format Date
  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr.startsWith("0001")) return "Not Provided";
    return new Date(dateStr).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const filteredPatients = patients.filter(p => 
    p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. HEADER & SEARCH */}
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3">
            <Users className="text-blue-600" /> Patient Directory
          </h2>
          <p className="text-gray-500 text-sm font-medium">Manage and review all registered patient profiles</p>
        </div>

        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 ring-blue-50 focus:bg-white transition-all font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 2. PATIENT LIST TABLE */}
      <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 text-[10px] font-black uppercase text-gray-400 tracking-widest">
              <tr>
                <th className="px-8 py-5">Full Name</th>
                <th className="px-8 py-5">Contact Info</th>
                <th className="px-8 py-5">Gender</th>
                <th className="px-8 py-5 text-right">Records</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPatients.map((p) => (
                <tr key={p.userId} className="hover:bg-blue-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-black text-lg shadow-inner overflow-hidden">
                         {p.profilePictureUrl ? (
                            <img src={`${API_BASE_URL}${p.profilePictureUrl}`} className="h-full w-full object-cover" alt="P" />
                         ) : p.fullName.charAt(0)}
                      </div>
                      <span className="font-bold text-gray-800">{p.fullName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                        <Mail size={12} className="text-gray-300" /> {p.email}
                      </span>
                      <span className="text-[10px] font-bold text-gray-400 mt-1 flex items-center gap-1">
                        <Phone size={10} className="text-gray-300" /> {p.phoneNumber}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase w-fit border ${
                      p.gender.toLowerCase() === 'male' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-pink-50 text-pink-600 border-pink-100'
                    }`}>
                      {p.gender.toLowerCase() === 'male' ? <Mars size={12}/> : <Venus size={12}/>}
                      {p.gender}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => setSelectedPatient(p)}
                      className="inline-flex items-center gap-1 text-blue-600 font-black text-[10px] uppercase hover:underline tracking-widest transition-all group-hover:gap-2"
                    >
                      View Profile <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredPatients.length === 0 && (
          <div className="p-20 text-center">
            <UserCircle size={48} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 font-bold uppercase text-xs">No patients found matching your search</p>
          </div>
        )}
      </div>

      {/* 3. PATIENT DETAIL MODAL */}
      {selectedPatient && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-zoomIn flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-3">
                 <div className="bg-blue-600 p-2.5 rounded-2xl text-white shadow-lg shadow-blue-200">
                    <User size={24}/>
                 </div>
                 <div>
                    <h3 className="text-xl font-black text-gray-900 uppercase">Patient Profile</h3>
                    <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mt-0.5">Verified System Identity</p>
                 </div>
              </div>
              <button onClick={() => setSelectedPatient(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500">
                <X size={28}/>
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-10 space-y-8 overflow-y-auto">
              <div className="flex flex-col items-center text-center">
                 <div className="w-32 h-32 rounded-[2.5rem] bg-blue-50 border-4 border-white shadow-xl overflow-hidden mb-4 ring-1 ring-gray-100">
                    {selectedPatient.profilePictureUrl ? (
                        <img src={`${API_BASE_URL}${selectedPatient.profilePictureUrl}`} className="h-full w-full object-cover" />
                    ) : (
                        <div className="h-full w-full flex items-center justify-center text-5xl font-black text-blue-200 uppercase">
                            {selectedPatient.fullName.charAt(0)}
                        </div>
                    )}
                 </div>
                 <h4 className="text-2xl font-black text-gray-900 leading-tight">{selectedPatient.fullName}</h4>
                 <p className="text-blue-600 font-bold text-sm mt-1">{selectedPatient.email}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Section */}
                <div className="space-y-4 bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
                  <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Info size={14}/> Biological Info
                  </h5>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-gray-200/50 pb-2">
                      <span className="text-xs font-medium text-gray-500">Gender</span>
                      <span className="text-xs font-black text-gray-800 uppercase">{selectedPatient.gender}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-gray-500">Birth Date</span>
                      <span className="text-xs font-black text-gray-800">{formatDate(selectedPatient.dateOfBirth)}</span>
                    </div>
                  </div>
                </div>

                {/* Contact Section */}
                <div className="space-y-4 bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
                  <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Phone size={14}/> Contact Details
                  </h5>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-gray-200/50 pb-2">
                      <span className="text-xs font-medium text-gray-500">Phone</span>
                      <span className="text-xs font-black text-gray-800">{selectedPatient.phoneNumber}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-gray-500">User UID</span>
                      <span className="text-[10px] font-mono font-bold text-blue-600 truncate max-w-[100px]">{selectedPatient.userId.split('-')[0]}...</span>
                    </div>
                  </div>
                </div>

                {/* Address Section */}
                <div className="md:col-span-2 space-y-4 bg-blue-600 p-8 rounded-[2rem] text-white shadow-xl shadow-blue-100">
                  <h5 className="text-[10px] font-black text-blue-200 uppercase tracking-widest flex items-center gap-2">
                    <MapPin size={14}/> Permanent Address
                  </h5>
                  <p className="text-lg font-bold leading-relaxed">
                    {selectedPatient.address}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="p-8 bg-gray-50/50 border-t flex justify-center">
               <button 
                 onClick={() => setSelectedPatient(null)}
                 className="px-10 py-3 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-lg active:scale-95"
               >
                 Close Directory
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}