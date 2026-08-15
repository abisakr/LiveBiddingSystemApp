import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, Trash2, Save, Loader2, CalendarDays, X } from 'lucide-react';
import { 
  setDoctorAvailability, 
  getDoctorAvailability, 
  deleteDaySchedule, 
  deleteTimeRange 
} from '../../services/doctorService';
import { toast } from 'react-toastify';

interface TimeRange {
  timeRangeId: number;
  availableTime: string;
  isAvailable: string;
}

interface DayAvailability {
  doctorWeeklyAvailabilityId: number;
  dayOfWeek: string;
  availableDate: string;
  timeRanges: TimeRange[];
}

interface Props {
  userId: string;
}

export default function AvailabilityManagement({ userId }: Props) {
  const [existingAvailabilities, setExistingAvailabilities] = useState<DayAvailability[]>([]);
  const [date, setDate] = useState('');
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [currentTime, setCurrentTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const token = localStorage.getItem("token") || "";

  useEffect(() => {
    fetchSchedule();
  }, [userId]);

  const fetchSchedule = async () => {
    try {
      setFetchLoading(true);
      const response = await getDoctorAvailability(userId, token);
      setExistingAvailabilities(response.data?.availabilities || []);
    } catch (error) {
      console.error("Failed to fetch schedule");
    } finally {
      setFetchLoading(false);
    }
  };

  const addTimeSlot = () => {
    if (currentTime && !timeSlots.includes(currentTime)) {
      setTimeSlots([...timeSlots, currentTime]);
      setCurrentTime('');
    }
  };

  const handleSave = async () => {
    if (!date || timeSlots.length === 0) return alert("Please select date and add slots");
    
    const payload = {
      availabilities: [{
        availableDate: date,
        timeRanges: timeSlots.map(t => ({ availableTime: t }))
      }]
    };

    try {
      setLoading(true);
      await setDoctorAvailability(payload, token);
      toast.success("Availability saved!");
      setTimeSlots([]);
      setDate('');
      fetchSchedule(); // Refresh list
    } catch (error) {
      toast.error("Failed to save schedule");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDay = async (id: number) => {
    if (!confirm("Delete all slots for this day?")) return;
    try {
      await deleteDaySchedule(id, token);
      toast.success("Day schedule deleted successfully");
      fetchSchedule();
    } catch (error) {
      toast.error("Failed to delete day");
    }
  };

  const handleDeleteTime = async (id: number) => {
    try {
      await deleteTimeRange(id, token);
      toast.success("Time slot deleted successfully");
      fetchSchedule();
    } catch (error) {
      toast.error("Failed to delete time slot");
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* SECTION 1: ADD NEW AVAILABILITY */}
      <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Plus size={20}/></div>
          <h2 className="text-xl font-bold text-gray-900">Add New Availability</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Select Date</label>
            <input 
              type="date" 
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Add Time Slot (e.g. 09:00 AM)</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="10:00 AM"
                className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={currentTime}
                onChange={(e) => setCurrentTime(e.target.value)}
              />
              <button onClick={addTimeSlot} className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-colors">
                <Plus size={24} />
              </button>
            </div>
          </div>
          <button 
            onClick={handleSave}
            disabled={loading || !date || timeSlots.length === 0}
            className="bg-green-600 text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-700 disabled:opacity-50 transition-all"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
            Save Schedule
          </button>
        </div>

        {timeSlots.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {timeSlots.map((slot, i) => (
              <span key={i} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2">
                {slot} <X size={14} className="cursor-pointer" onClick={() => setTimeSlots(timeSlots.filter((_, idx) => idx !== i))}/>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: CURRENT SCHEDULE */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><CalendarDays size={20}/></div>
          <h2 className="text-xl font-bold text-gray-900">Current Schedule</h2>
        </div>

        {fetchLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
        ) : existingAvailabilities.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed text-gray-400">
            No active schedule found. Add your availability above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {existingAvailabilities.map((day) => (
              <div key={day.doctorWeeklyAvailabilityId} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group">
                <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-blue-600 uppercase">{day.dayOfWeek}</p>
                    <p className="text-sm font-bold text-gray-900">{day.availableDate}</p>
                  </div>
                  <button 
                    onClick={() => handleDeleteDay(day.doctorWeeklyAvailabilityId)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete full day"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="p-4 space-y-2">
                  {day.timeRanges.map((time) => (
                    <div key={time.timeRangeId} className="flex items-center justify-between bg-white p-2 rounded-lg border border-gray-100 group/item hover:border-blue-200 transition-colors">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-gray-400" />
                        <span className="text-sm font-medium text-gray-700">{time.availableTime}</span>
                        <span className={`text-[10px] px-1.5 rounded-full font-bold ${time.isAvailable === 'Yes' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                          {time.isAvailable === 'Yes' ? 'Free' : 'Booked'}
                        </span>
                      </div>
                      {time.isAvailable === 'Yes' && (
                        <button 
                          onClick={() => handleDeleteTime(time.timeRangeId)}
                          className="opacity-0 group-hover/item:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}