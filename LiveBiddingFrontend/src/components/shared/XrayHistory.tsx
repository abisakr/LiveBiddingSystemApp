import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Calendar, MapPin, ChevronRight, Activity, Download, 
  ExternalLink, RefreshCcw, Clock, AlertCircle, 
  CheckCircle2, FileText, X, Eye, Search, Filter, Database
} from 'lucide-react';

interface HistoryRecord {
  xRayImageUrl: string;
  result: string;
  confidence: number;
  gradCamUrl: string;
  recommendedHospital: string;
  dateTime: string;
}

const API_BASE_URL = 'https://localhost:7060';

export default function XrayHistory() {
  const { token } = useAuth();
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [filter, setFilter] = useState<'all' | 'pneumonia' | 'normal'>('all');

  useEffect(() => {
    fetchXrayHistory();
  }, []);

  const fetchXrayHistory = async () => {
    if (!token) {
      setError('Authentication required.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/XRayRecords/xray-history`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Connection to radiology server failed");

      const data = await response.json();
      if (data.success && data.data) {
        setRecords(data.data);
      }
    } catch (err) {
      setError('System could not retrieve records. Verify network connection.');
    } finally {
      setLoading(false);
    }
  };

  const parseHospitalInfo = (hospitalStr: string) => {
    const cleaned = hospitalStr.replace(/[\[\]]/g, '');
    const parts = cleaned.split(',').map(p => p.trim());
    return {
      name: parts[0] || 'Medical Facility',
      city: parts[1] || 'Main City',
      province: parts[2] || '',
      distance: parts[3] || '',
    };
  };

  const handleGetDirections = (hospitalName: string, city: string) => {
    const query = encodeURIComponent(`${hospitalName} ${city}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  const filteredRecords = records.filter(r => {
    if (filter === 'pneumonia') return r.result.includes('Pneumonia');
    if (filter === 'normal') return r.result.includes('Normal');
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-fadeIn">
      {/* HEADER SECTION */}
      <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100 flex flex-col lg:flex-row justify-between items-center gap-8">
        <div className="text-center lg:text-left">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3 justify-center lg:justify-start">
            <Activity className="text-blue-600" /> Radiology Scan History
          </h2>
          <p className="text-gray-500 font-medium mt-1">Review AI-assisted clinical findings and diagnostic reports</p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
            <div className="flex p-1 bg-gray-100 rounded-2xl border">
                {(['all', 'pneumonia', 'normal'] as const).map((t) => (
                    <button 
                        key={t}
                        onClick={() => setFilter(t)}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${filter === t ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>
            <button
                onClick={fetchXrayHistory}
                className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-95"
            >
                <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
            </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-5 rounded-r-[2rem] flex items-center gap-4 shadow-sm shadow-red-100">
          <AlertCircle className="text-red-500" />
          <p className="text-red-800 font-bold">{error}</p>
        </div>
      )}

      {/* RECORD GRID */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => <div key={i} className="h-80 bg-white rounded-[2.5rem] animate-pulse border border-gray-100"></div>)}
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
          <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <Database className="text-gray-200" size={40} />
          </div>
          <p className="text-xl font-black text-gray-400 uppercase tracking-widest">No matching records found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRecords.map((record, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col cursor-pointer"
              onClick={() => setSelectedRecord(record)}
            >
              <div className="relative h-56 bg-gray-900">
                <img
                  src={`${API_BASE_URL}/${record.xRayImageUrl}`}
                  className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700"
                  alt="Scan"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute top-5 left-5">
                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter shadow-lg ${
                        record.result.includes('Pneumonia') ? 'bg-red-600 text-white' : 'bg-emerald-500 text-white'
                    }`}>
                        {record.result}
                    </span>
                </div>
                <div className="absolute bottom-5 left-5 right-5 flex justify-between items-end">
                    <div>
                        <p className="text-[10px] font-black text-white/60 uppercase">Scan Confidence</p>
                        <p className="text-2xl font-black text-white">{(record.confidence * 100).toFixed(1)}%</p>
                    </div>
                    <div className="bg-white/20 backdrop-blur-md p-2 rounded-xl text-white">
                        <Eye size={20}/>
                    </div>
                </div>
              </div>
              
              <div className="p-8 space-y-4">
                <div className="flex items-center gap-3 text-gray-400">
                  <Clock size={16} />
                  <span className="text-xs font-black uppercase tracking-widest">{record.dateTime}</span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                   <p className="text-[10px] font-black text-gray-400 uppercase">Case Status: Verified</p>
                   <button className="text-blue-600 font-black text-xs uppercase hover:underline">Full Report →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DIAGNOSTIC MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col animate-zoomIn">
            {/* Modal Header */}
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
              <div className="flex items-center gap-4">
                <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-xl shadow-blue-100">
                  <FileText size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 uppercase">Radiology Diagnosis</h2>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">Verified AI Assessment</p>
                </div>
              </div>
              <button onClick={() => setSelectedRecord(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-red-500"><X size={32} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 lg:p-16 space-y-12">
              {/* IMAGE COMPARISON SECTION */}
              <div className="grid md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Digital X-Ray Scan</p>
                     <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded text-[8px] font-black uppercase">Input Source</span>
                  </div>
                  <div className="bg-gray-100 rounded-[2.5rem] p-4 border-2 border-gray-200 shadow-inner">
                    <img src={`${API_BASE_URL}/${selectedRecord.xRayImageUrl}`} className="w-full h-auto rounded-[2rem] shadow-lg" alt="Raw" />
                  </div>
                </div>
                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                     <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">AI Prediction Map</p>
                     <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-[8px] font-black uppercase">Grad-CAM Visualization</span>
                  </div>
                  <div className="bg-gray-100 rounded-[2.5rem] p-4 border-2 border-blue-100 shadow-inner">
                    <img src={`${API_BASE_URL}/${selectedRecord.gradCamUrl}`} className="w-full h-auto rounded-[2rem] shadow-lg" alt="AI Heatmap" />
                  </div>
                </div>
              </div>

              {/* DATA SUMMARY */}
              <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-3">AI Finding</p>
                  <p className={`text-2xl font-black ${selectedRecord.result.includes('Pneumonia') ? 'text-red-600' : 'text-emerald-600'}`}>
                    {selectedRecord.result}
                  </p>
                </div>
                <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-3">Confidence</p>
                  <p className="text-3xl font-black text-blue-600">{(selectedRecord.confidence * 100).toFixed(2)}%</p>
                </div>
                <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-3">Analysis Time</p>
                  <p className="text-lg font-bold text-gray-800 leading-tight">{selectedRecord.dateTime}</p>
                </div>
              </div>

              {/* HOSPITAL REFERRAL */}
              <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-[3rem] p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-blue-200">
                <div className="flex items-start gap-6">
                  <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-sm">
                    <MapPin size={32} />
                  </div>
                  <div>
                    <p className="text-blue-100 text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">Radiology Referral</p>
                    {(() => {
                      const h = parseHospitalInfo(selectedRecord.recommendedHospital);
                      return (
                        <>
                          <h3 className="text-3xl font-black">{h.name}</h3>
                          <p className="text-blue-100 text-lg font-medium opacity-90">{h.city}, {h.province} • Distance: {h.distance}</p>
                        </>
                      );
                    })()}
                  </div>
                </div>
                <button 
                  onClick={() => {
                    const h = parseHospitalInfo(selectedRecord.recommendedHospital);
                    handleGetDirections(h.name, h.city);
                  }}
                  className="bg-white text-blue-700 px-10 py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest hover:bg-blue-50 transition-all shadow-xl active:scale-95 flex items-center gap-3"
                >
                  <Navigation size={20} />
                  Get Directions
                </button>
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="p-10 border-t border-gray-100 flex flex-col sm:flex-row gap-4 bg-gray-50/50">
                <button className="flex-1 flex items-center justify-center gap-3 bg-gray-900 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all">
                  <Download size={18} /> Download Diagnostic PDF
                </button>
                <button onClick={() => setSelectedRecord(null)} className="flex-1 flex items-center justify-center gap-3 bg-white border border-gray-200 text-gray-500 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-100 transition-all">
                  Close Report
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const Navigation = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m3 11 19-9-9 19-2-8-8-2Z"/></svg>
);