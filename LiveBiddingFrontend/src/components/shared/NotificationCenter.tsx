import { useEffect, useState } from "react";
import { 
  Bell, 
  MessageSquare, 
  Calendar, 
  CheckCircle, 
  MailOpen, 
  Mail,
  Loader2
} from "lucide-react";
import { getDoctorNotifications } from "../../services/doctorService";
import { markNotificationAsRead } from "../../services/authService";

interface Notification {
  notificationId: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationCenterProps {
  setUnreadCount: (count: number) => void;
}

export default function NotificationCenter({ setUnreadCount }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await getDoctorNotifications(token);
      const notificationList = response.data || [];
      setNotifications(notificationList);
      updateBadge(notificationList);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateBadge = (list: Notification[]) => {
    const unreadCount = list.filter((n) => !n.isRead).length;
    setUnreadCount(unreadCount);
  };

  const handleToggleRead = async (id: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      // Call the backend (POST https://localhost:7095/api/Notification/isRead?notificationId=ID)
      await markNotificationAsRead(id, token);
      
      // Update local state immediately for snappy UI
      const updatedNotifications = notifications.map((n) =>
        n.notificationId === id ? { ...n, isRead: !n.isRead } : n
      );
      
      setNotifications(updatedNotifications);
      updateBadge(updatedNotifications);
    } catch (error) {
      console.error("Failed to toggle notification status:", error);
    }
  };

  const getNotificationStyles = (message: string) => {
    const msg = message.toLowerCase();
    if (msg.includes("blog") || msg.includes("comment")) {
      return { 
        icon: <MessageSquare className="w-5 h-5 text-green-600" />, 
        color: "bg-green-50 border-l-4 border-green-600",
        title: "Blog Activity" 
      };
    }
    if (msg.includes("appointment")) {
      return { 
        icon: <Calendar className="w-5 h-5 text-blue-600" />, 
        color: "bg-blue-50 border-l-4 border-blue-600",
        title: "Appointment" 
      };
    }
    return { 
      icon: <Bell className="w-5 h-5 text-gray-600" />, 
      color: "bg-gray-50 border-l-4 border-gray-600",
      title: "Notification" 
    };
  };

  const filteredNotifications = notifications.filter((n) =>
    filter === "unread" ? !n.isRead : true
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl">
          <button
            onClick={() => setFilter("all")}
            className={`px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
              filter === "all" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
              filter === "unread" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Unread
          </button>
        </div>
        
        <button 
          onClick={fetchNotifications}
          className="text-xs font-bold text-blue-600 hover:underline"
        >
          Refresh List
        </button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center">
            <Loader2 className="animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-gray-400 font-bold text-[10px] uppercase">Fetching Notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
               <Bell className="text-gray-300" />
            </div>
            <p className="text-gray-500 font-bold">No notifications to show</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filteredNotifications.map((n) => {
              const styles = getNotificationStyles(n.message);
              return (
                <div
                  key={n.notificationId}
                  className={`p-6 transition-all group ${!n.isRead ? styles.color : "bg-white"}`}
                >
                  <div className="flex items-start gap-5">
                    <div className={`p-3 rounded-2xl ${!n.isRead ? "bg-white shadow-sm" : "bg-gray-50"}`}>
                      {styles.icon}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-black text-gray-900 text-base flex items-center gap-2">
                            {styles.title}
                            {!n.isRead && (
                              <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
                            )}
                          </h3>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter mt-0.5">
                            {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>

                        {/* Toggle Read/Unread Button */}
                        <button
                          onClick={() => handleToggleRead(n.notificationId)}
                          className={`p-2 rounded-xl transition-all ${
                            n.isRead 
                            ? "text-gray-300 hover:text-blue-600 hover:bg-blue-50" 
                            : "text-blue-600 bg-white shadow-sm hover:bg-blue-600 hover:text-white"
                          }`}
                          title={n.isRead ? "Mark as Unread" : "Mark as Read"}
                        >
                          {n.isRead ? <Mail size={18} /> : <MailOpen size={18} />}
                        </button>
                      </div>

                      <p className={`mt-3 text-sm leading-relaxed ${!n.isRead ? "text-gray-800 font-bold" : "text-gray-500 font-medium"}`}>
                        {n.message}
                      </p>

                      {!n.isRead && (
                        <div className="mt-4 flex items-center gap-2 text-blue-600">
                           <CheckCircle size={14} />
                           <button 
                             onClick={() => handleToggleRead(n.notificationId)}
                             className="text-[10px] font-black uppercase tracking-widest hover:underline"
                           >
                             Quick Mark as Read
                           </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}