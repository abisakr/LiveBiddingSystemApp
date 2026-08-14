import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, XCircle, Loader2, 
  Phone, MapPin, Navigation, Info, ExternalLink 
} from 'lucide-react';

interface Appointment {
  appointmentId: number;
  doctorName: string;
  availableDate: string;
  availableTime: string;
  status: string;
  bookingDateTime: string;
  profilePictureUrl: string | null;
  transactionStatus: string;
  visited: boolean;
  // NEW DATA FIELDS
  phoneNumber: string;
  clinicAddress: string;
  latitude: number;
  longitude: number;
}

interface Props {
  token: string | null;
  API_BASE_URL: string;
}

export default function PatientAppointments({ token, API_BASE_URL }: Props) {
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, [token]);

  const fetchAppointments = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const [upcomingRes, allRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/Appointments/getUpcommingAppointments`, { headers }),
        fetch(`${API_BASE_URL}/api/Appointments/patient`, { headers })
      ]);

      const upcomingJson = await upcomingRes.json();
      const allJson = await allRes.json();

      if (upcomingJson.success) setUpcomingAppointments(upcomingJson.data);
      if (allJson.success) setAllAppointments(allJson.data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const openGoogleMaps = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const getStatusStyle = (status: string | undefined) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    switch (status.toLowerCase()) {
      case 'accepted':
      case 'success':
      case 'visited':
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
      case 'failed':
      case 'not-visited':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Upcoming Section */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <CheckCircle className="text-green-500" /> Confirmed Upcoming
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {upcomingAppointments.length === 0 ? (
            <p className="text-gray-400 italic">No upcoming visits found.</p>
          ) : (
            upcomingAppointments.map((apt) => (
              <div 
                key={apt.appointmentId} 
                onClick={() => setSelectedApt(apt)}
                className="p-5 rounded-[2rem] border border-blue-50 bg-blue-50/20 flex gap-4 items-center shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
              >
                <div className="w-14 h-14 bg-white rounded-2xl overflow-hidden shadow-sm flex-shrink-0">
                  {apt.profilePictureUrl ? (
                    <img src={`${API_BASE_URL}${apt.profilePictureUrl}`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600 font-bold uppercase">
                      {apt.doctorName.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">{apt.doctorName}</p>
                  <p className="text-[11px] text-gray-500 font-medium">{new Date(apt.availableDate).toDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${getStatusStyle(apt.status)}`}>
                  {apt.status}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 2. History Table */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h2 className="text-xl font-bold text-gray-900">Booking History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Doctor</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Schedule</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Payment</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Appt. Status</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Visit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allAppointments.map((apt) => (
                <tr 
                  key={apt.appointmentId} 
                  onClick={() => setSelectedApt(apt)}
                  className="hover:bg-gray-50/80 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-gray-100">
                        {apt.profilePictureUrl ? (
                          <img src={`${API_BASE_URL}${apt.profilePictureUrl}`} className="w-full h-full object-cover" />
                        ) : <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-bold">{apt.doctorName.charAt(0)}</div>}
                      </div>
                      <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{apt.doctorName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-sm">
                    {new Date(apt.availableDate).toLocaleDateString()}<br/>
                    <span className="text-[10px] text-gray-400 font-bold">{apt.availableTime}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusStyle(apt.transactionStatus)}`}>
                      {apt.transactionStatus}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusStyle(apt.status)}`}>
                      {apt.status}
                    </span>
                  </td>
                   <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusStyle(apt.visited ? 'visited' : 'not-visited')}`}>
                      {apt.visited ? 'Visited' : 'Not Visited'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. DETAILED MODAL */}
      {selectedApt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-zoomIn flex flex-col max-h-[95vh]">
            <div className="p-8 border-b flex justify-between items-center bg-gray-50/30">
              <div className="flex items-center gap-3">
                 <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200">
                    <Info size={20}/>
                 </div>
                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Appointment Detail</h3>
              </div>
              <button onClick={() => setSelectedApt(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500">
                <XCircle size={28}/>
              </button>
            </div>
            
            <div className="p-8 space-y-6 overflow-y-auto">
              {/* Doctor Header Info */}
              <div className="flex items-center gap-6 p-5 bg-blue-50/50 rounded-3xl border border-blue-100">
                <div className="w-24 h-24 rounded-[1.5rem] overflow-hidden shadow-md bg-white p-1">
                  {selectedApt.profilePictureUrl ? (
                    <img src={`${API_BASE_URL}${selectedApt.profilePictureUrl}`} className="w-full h-full object-cover rounded-[1.2rem]" />
                  ) : <div className="w-full h-full bg-blue-600 flex items-center justify-center text-white font-black text-3xl rounded-[1.2rem]">{selectedApt.doctorName.charAt(0)}</div>}
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-black text-gray-900 leading-tight">{selectedApt.doctorName}</h4>
                  <div className="flex items-center gap-2 mt-2 text-blue-600 bg-white w-fit px-3 py-1 rounded-full border border-blue-100">
                     <Phone size={14} fill="currentColor" />
                     <span className="text-sm font-black">{selectedApt.phoneNumber}</span>
                  </div>
                </div>
              </div>

              {/* Clinic & Directions */}
              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                  <div className="flex items-start gap-4">
                     <div className="bg-white p-3 rounded-2xl shadow-sm text-blue-600">
                        <MapPin size={24} />
                     </div>
                     <div className="flex-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Clinic Location</p>
                        <p className="text-sm font-bold text-gray-700 leading-relaxed mb-4">
                            {selectedApt.clinicAddress}
                        </p>
                        <button 
                           onClick={() => openGoogleMaps(selectedApt.latitude, selectedApt.longitude)}
                           className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
                        >
                           <Navigation size={16} /> Get Directions
                        </button>
                     </div>
                  </div>
              </div>

              {/* Grid Data */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-white border border-gray-100 rounded-3xl shadow-sm">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Payment</p>
                  <p className={`text-sm font-black ${selectedApt.transactionStatus === 'Completed' || selectedApt.transactionStatus === 'Success' ? 'text-green-600' : 'text-orange-600'}`}>
                    {selectedApt.transactionStatus}
                  </p>
                </div>
                <div className="p-5 bg-white border border-gray-100 rounded-3xl shadow-sm">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Visit Status</p>
                  <p className="text-sm font-black text-gray-700">{selectedApt.visited ? "Patient Visited" : "Not Visited Yet"}</p>
                </div>
                <div className="p-5 bg-white border border-gray-100 rounded-3xl shadow-sm">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Date</p>
                  <p className="text-sm font-black text-gray-700">{selectedApt.availableDate}</p>
                </div>
                <div className="p-5 bg-white border border-gray-100 rounded-3xl shadow-sm">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Time</p>
                  <p className="text-sm font-black text-gray-700">{selectedApt.availableTime}</p>
                </div>
              </div>

              {/* Footer Summary */}
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Appointment Registration</p>
                 <p className="text-xs font-medium text-gray-300 mb-4 tracking-tight">Booked on: {selectedApt.bookingDateTime}</p>
                 <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Amount Paid</span>
                    <span className="text-2xl font-black">Rs. 500</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}