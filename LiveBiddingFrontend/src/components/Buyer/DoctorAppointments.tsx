import React, { useEffect, useState } from 'react';
import { 
  Check, X, User, Clock, Calendar, 
  CheckCircle2, UserCheck, AlertCircle, 
  History, Wallet, ArrowLeft, Activity, FileText,
  Search, Info, Eye, Download
} from 'lucide-react';
import { 
  getTodaysDoctorAppointments, 
  updateAppointmentStatus, 
  updateAppointmentVisited,
  getAllDoctorAppointments,
  getPatientById,
  getPatientXrayHistory
} from '../../services/doctorService';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'today' | 'all'>('today');
  
  // Patient View States
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [patientHistory, setPatientHistory] = useState<any[]>([]);
  const [viewLoading, setViewLoading] = useState(false);

  // NEW: Diagnostic Report Modal State
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);

  const token = localStorage.getItem("token") || "";

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = filter === 'today' 
        ? await getTodaysDoctorAppointments(token) 
        : await getAllDoctorAppointments(token);
      setAppointments(res.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientClick = async (patientId: number) => {
    try {
      setViewLoading(true);
      const [profileRes, historyRes] = await Promise.all([
        getPatientById(patientId, token),
        getPatientXrayHistory(patientId, token)
      ]);

      if (profileRes.success) {
        setSelectedPatient(profileRes.data);
        setPatientHistory(historyRes.data || []);
      }
    } catch (error) {
      alert("Failed to fetch patient records.");
    } finally {
      setViewLoading(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: number) => {
    if (!confirm(`Are you sure you want to ${status === 1 ? 'Accept' : 'Reject'}?`)) return;
    const res = await updateAppointmentStatus(id, status, token);
    if (res.success) fetchData();
  };

  const handleMarkVisited = async (id: number) => {
    const res = await updateAppointmentVisited(id, token);
    if (res.success) {
      alert("Patient marked as visited!");
      fetchData();
    }
  };

  // Helper for formatting date strings
  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr.startsWith("0001")) return "Not Provided";
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  // --- RENDER PATIENT DETAIL VIEW ---
  if (selectedPatient) {
    return (
      <div className="space-y-8 animate-fadeIn pb-20">
        <button 
          onClick={() => setSelectedPatient(null)}
          className="flex items-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all"
        >
          <ArrowLeft size={20} /> Back to Appointments
        </button>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
          <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
          <div className="px-10 pb-10">
            <div className="relative -mt-12 flex items-end gap-6 mb-8">
              <div className="w-32 h-32 bg-white p-1 rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
                {selectedPatient.profilePictureUrl ? (
                  <img src={`https://localhost:7060${selectedPatient.profilePictureUrl}`} className="w-full h-full object-cover" />
                ) : <div className="w-full h-full bg-blue-50 flex items-center justify-center text-blue-600 text-4xl font-bold">{selectedPatient.fullName.charAt(0)}</div>}
              </div>
              <div className="mb-2">
                <h2 className="text-3xl font-black text-gray-900">{selectedPatient.fullName}</h2>
                <div className="flex items-center gap-3 mt-1">
                   <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-2 py-1 rounded-full uppercase">Patient Profile</span>
                   <span className="text-gray-400 text-xs font-bold flex items-center gap-1"><Clock size={12}/> Last active: Just now</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 bg-gray-50 rounded-3xl space-y-4">
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><User size={14}/> Personal Details</h4>
                <div className="space-y-2">
                   <div className="flex justify-between border-b pb-2"><span className="text-gray-500 text-sm">Gender</span><span className="font-bold">{selectedPatient.gender}</span></div>
                   {/* ADDED DATE OF BIRTH HERE */}
                   <div className="flex justify-between border-b pb-2"><span className="text-gray-500 text-sm">Date of Birth</span><span className="font-bold">{formatDate(selectedPatient.dateOfBirth)}</span></div>
                   <div className="flex justify-between"><span className="text-gray-500 text-sm">Patient Email</span><span className="font-bold text-sm">{selectedPatient.email}</span></div>
                </div>
              </div>
              <div className="p-6 bg-gray-50 rounded-3xl space-y-4">
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><MapPin size={14}/> Contact & Address</h4>
                <div className="space-y-2">
                   <div className="flex justify-between border-b pb-2"><span className="text-gray-500 text-sm">Phone</span><span className="font-bold">{selectedPatient.phoneNumber}</span></div>
                   <div className="flex flex-col"><span className="text-gray-500 text-sm mb-1">Permanent Address</span><span className="font-bold text-gray-700">{selectedPatient.address}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SCREENING HISTORY LIST */}
        <div className="space-y-4">
          <h3 className="text-2xl font-black text-gray-900 flex items-center gap-2 px-2">
            <Activity className="text-blue-600" /> Clinical Screening History
          </h3>
          
          {patientHistory.length === 0 ? (
            <div className="bg-white p-10 text-center rounded-3xl border border-dashed text-gray-400 font-medium italic">
              No radiology records associated with this patient.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {patientHistory.map((record, index) => (
                <div 
                    key={index} 
                    onClick={() => setSelectedRecord(record)}
                    className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex gap-5 hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer group"
                >
                  <div className="w-32 h-32 bg-gray-900 rounded-2xl overflow-hidden flex-shrink-0 relative">
                    <img src={`https://localhost:7060/${record.xRayImageUrl}`} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                       <Eye className="text-white" />
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-start">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${record.result === 'Pneumonia Detected' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                        {record.result}
                      </span>
                      <p className="text-[10px] font-bold text-gray-400">{record.dateTime.split(' ')[0]}</p>
                    </div>
                    <h5 className="text-xs font-black text-gray-400 uppercase tracking-widest mt-2">AI Confidence</h5>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${record.result === 'Pneumonia Detected' ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${record.confidence * 100}%` }}></div>
                    </div>
                    <div className="flex justify-between items-end">
                       <p className="text-xl font-black text-blue-600">{(record.confidence * 100).toFixed(1)}%</p>
                       <p className="text-[10px] font-bold text-blue-600 underline">View Full Report</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- FULL DIAGNOSTIC REPORT MODAL --- */}
        {selectedRecord && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
             <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden animate-zoomIn flex flex-col max-h-[90vh]">
                <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
                    <div className="flex items-center gap-3">
                       <div className="bg-blue-600 p-2.5 rounded-2xl text-white shadow-lg shadow-blue-200"><Activity size={24}/></div>
                       <div>
                          <h2 className="text-xl font-black text-gray-900 uppercase">AI Radiology Report</h2>
                          <p className="text-xs text-gray-400 font-bold tracking-widest">Case ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                       </div>
                    </div>
                    <button onClick={() => setSelectedRecord(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors"><X size={28}/></button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-10">
                   {/* Visual Comparison */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-4 text-center">
                         <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Input X-ray Scan</p>
                         <div className="bg-gray-100 p-4 rounded-[2rem] border-2 border-gray-200 shadow-inner">
                            <img src={`https://localhost:7060/${selectedRecord.xRayImageUrl}`} className="w-full h-auto rounded-2xl" alt="Raw" />
                         </div>
                      </div>
                      <div className="space-y-4 text-center">
                         <p className="text-xs font-black text-blue-600 uppercase tracking-widest">AI Visualization (GradCAM)</p>
                         <div className="bg-gray-100 p-4 rounded-[2rem] border-2 border-blue-100 shadow-inner">
                            <img src={`https://localhost:7060/${selectedRecord.gradCamUrl}`} className="w-full h-auto rounded-2xl" alt="Gradcam" />
                         </div>
                      </div>
                   </div>

                   {/* Diagnostic Data Grid */}
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                         <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Primary Diagnosis</p>
                         <h4 className={`text-xl font-black ${selectedRecord.result.includes('Pneumonia') ? 'text-red-600' : 'text-green-600'}`}>{selectedRecord.result}</h4>
                      </div>
                      <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                         <p className="text-[10px] font-black text-gray-400 uppercase mb-2">AI Confidence</p>
                         <h4 className="text-2xl font-black text-blue-600">{(selectedRecord.confidence * 100).toFixed(2)}%</h4>
                      </div>
                      <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                         <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Screening Timestamp</p>
                         <h4 className="text-sm font-bold text-gray-800">{selectedRecord.dateTime}</h4>
                      </div>
                   </div>

                   {/* Recommendation */}
                   <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl shadow-blue-100">
                      <div className="flex items-start gap-4">
                         <Info size={40} className="text-blue-200" />
                         <div>
                            <p className="text-xs font-black uppercase text-blue-200 mb-1 tracking-widest">Clinical Recommendation</p>
                            <h3 className="text-xl font-black leading-tight">Patient should consult with specialized staff at:</h3>
                            <p className="text-blue-100 mt-1 font-bold italic">{selectedRecord.recommendedHospital}</p>
                         </div>
                      </div>
                      <button className="bg-white text-blue-600 px-8 py-3 rounded-2xl font-black hover:bg-blue-50 transition-all flex items-center gap-2 shadow-lg">
                        <Download size={20} /> Download PDF
                      </button>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    );
  }

  // --- RENDER LIST VIEW ---
  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* ... (Header Tab Switcher code remains the same) ... */}
      <div className="flex justify-between items-center bg-white p-4 rounded-3xl border shadow-sm">
        <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl">
          <button onClick={() => setFilter('today')} className={`px-6 py-2.5 rounded-xl font-bold transition-all ${filter === 'today' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Today's Schedule</button>
          <button onClick={() => setFilter('all')} className={`px-6 py-2.5 rounded-xl font-bold transition-all ${filter === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Full History</button>
        </div>
      </div>

      <div className="grid gap-4">
        {loading || viewLoading ? (
          <div className="text-center py-20"><Loader2 /></div>
        ) : appointments.length === 0 ? (
          <div className="bg-white p-20 text-center rounded-[2rem] border border-dashed border-gray-200"><History size={48} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500 font-bold">No records found.</p></div>
        ) : (
          appointments.map((apt) => (
            <div key={apt.appointmentId} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex flex-col lg:flex-row justify-between gap-6">
                
                <div className="flex items-center gap-4 min-w-[250px]">
                  <div 
                    className={`w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center overflow-hidden border-2 shadow-sm transition-all ${apt.status === 'Accepted' ? 'cursor-pointer hover:ring-4 ring-blue-100 border-blue-200' : 'border-white'}`}
                    onClick={() => apt.status === 'Accepted' && handlePatientClick(apt.patientId)}
                  >
                    {apt.profilePictureUrl ? (
                      <img src={`https://localhost:7060${apt.profilePictureUrl}`} className="w-full h-full object-cover" />
                    ) : <User className="text-blue-400" size={32} />}
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 text-lg leading-tight">{apt.patientName || "Anonymous Patient"}</h4>
                    <p className="text-xs font-bold text-gray-400">{apt.availableDate} • {apt.availableTime}</p>
                    {apt.status === 'Accepted' && <p className="text-[10px] text-blue-600 font-black mt-1 uppercase tracking-widest animate-pulse">View History</p>}
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className={`px-4 py-2 rounded-2xl border font-black text-[10px] uppercase tracking-tighter ${apt.transactionStatus === 'Completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                    <Wallet size={12} className="inline mr-1"/> Payment: {apt.transactionStatus || 'Unpaid'}
                  </div>
                  <div className={`px-4 py-2 rounded-2xl border font-black text-[10px] uppercase tracking-tighter ${apt.visited ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                    <UserCheck size={12} className="inline mr-1"/> {apt.visited ? 'Visited' : 'Not Visited'}
                  </div>
                  <div className={`px-4 py-2 rounded-2xl border font-black text-[10px] uppercase tracking-tighter ${apt.status === 'Accepted' ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'}`}>
                    {apt.status}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  {filter === 'today' && (
                    <>
                      {apt.status === 'Pending' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleStatusUpdate(apt.appointmentId, 1)} className="bg-green-600 text-white p-3 rounded-xl font-bold flex items-center gap-1 hover:bg-green-700 transition-all"><Check size={16}/> Accept</button>
                          <button onClick={() => handleStatusUpdate(apt.appointmentId, 2)} className="bg-white text-red-500 border border-red-100 p-3 rounded-xl font-bold flex items-center gap-1 hover:bg-red-50 transition-all"><X size={16}/> Reject</button>
                        </div>
                      )}
                      {apt.status === 'Accepted' && !apt.visited && (
                        <button onClick={() => handleMarkVisited(apt.appointmentId)} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg transition-all">Mark as Visited</button>
                      )}
                    </>
                  )}
                </div>

              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const MapPin = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
);

const Loader2 = () => (
  <div className="flex flex-col items-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-2"></div>
    <p className="text-gray-400 font-black text-[10px] uppercase">Retrieving Medical Records...</p>
  </div>
);