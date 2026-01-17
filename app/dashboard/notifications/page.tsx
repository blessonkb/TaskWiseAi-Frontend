"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Mail,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
  Trash2,
  Check,
  Search,
  Filter
} from "lucide-react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Sidebar from "../Sidebar";

interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  data: any;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, unread, mentions
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [notifRes, userRes] = await Promise.all([
        axios.get("http://localhost:5000/notifications?limit=100", config),
        axios.get("http://localhost:5000/profile", config)
      ]);

      setNotifications(notifRes.data);
      setUser(userRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/notifications/${id}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setNotifications(prev => 
        prev.map(n => n._id === id ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:5000/notifications/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        "http://localhost:5000/notifications/read-all",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error("Error marking all read:", error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "invitation": return <Mail size={20} className="text-[#5b5dff]" />;
      case "chat_message": return <MessageSquare size={20} className="text-blue-400" />;
      case "task_assigned": return <CheckCircle size={20} className="text-green-400" />;
      case "task_overdue": return <AlertCircle size={20} className="text-orange-400" />;
      default: return <Bell size={20} className="text-gray-400" />;
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread") return !n.read;
    return true;
  });

  return (
    <div className="flex min-h-screen bg-[#08090d] text-gray-200 font-sans">
      <Sidebar user={user} />
      
      <main className="flex-1 p-8 overflow-y-auto h-screen custom-scrollbar relative">
        <div className="max-w-4xl mx-auto">
          <header className="mb-8 flex items-end justify-between">
            <div>
               <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                 Notifications
                 <span className="text-sm font-bold bg-[#5b5dff]/10 text-[#5b5dff] px-3 py-1 rounded-full border border-[#5b5dff]/20">
                   {notifications.filter(n => !n.read).length} New
                 </span>
               </h1>
               <p className="text-gray-500 font-bold mt-2">Stay updated with your team's activity</p>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={handleMarkAllRead}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold transition-colors"
              >
                <Check size={16} /> Mark all Read
              </button>
            </div>
          </header>

          <div className="flex gap-4 mb-6 border-b border-white/5 pb-1">
            {["all", "unread"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 text-sm font-black uppercase tracking-widest border-b-2 transition-colors ${
                  filter === f 
                    ? "border-[#5b5dff] text-white" 
                    : "border-transparent text-gray-500 hover:text-gray-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
             <AnimatePresence>
               {filteredNotifications.length === 0 ? (
                 <div className="text-center py-20 text-gray-500 font-bold">
                   No notifications found
                 </div>
               ) : (
                 filteredNotifications.map((notification) => (
                   <motion.div
                     key={notification._id}
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, height: 0 }}
                     onClick={() => notification.actionUrl && router.push(notification.actionUrl)}
                     className={`group relative flex gap-4 p-5 rounded-2xl border transition-all cursor-pointer ${
                       notification.read 
                         ? "bg-[#12141a] border-white/5 hover:border-white/10" 
                         : "bg-[#5b5dff]/5 border-[#5b5dff]/20 hover:border-[#5b5dff]/40"
                     }`}
                   >
                     <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                       notification.read ? "bg-white/5" : "bg-[#12141a] border border-[#5b5dff]/20"
                     }`}>
                       {getIcon(notification.type)}
                     </div>
                     
                     <div className="flex-1 min-w-0">
                       <div className="flex justify-between items-start">
                         <h3 className={`text-base font-bold mb-1 ${notification.read ? "text-gray-300" : "text-white"}`}>
                           {notification.title}
                         </h3>
                         <span className="text-[10px] font-bold text-gray-600 flex items-center gap-1">
                           <Clock size={12} />
                           {new Date(notification.createdAt).toLocaleDateString()}
                         </span>
                       </div>
                       <p className="text-sm text-gray-500 font-medium leading-relaxed">
                         {notification.message}
                       </p>
                     </div>

                     <div className="absolute right-4 bottom-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       {!notification.read && (
                         <button 
                           onClick={(e) => handleMarkAsRead(notification._id, e)}
                           className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
                           title="Mark as read"
                         >
                           <div className="w-2 h-2 rounded-full bg-current" />
                         </button>
                       )}
                       <button 
                         onClick={(e) => handleDelete(notification._id, e)}
                         className="p-2 bg-white/5 hover:bg-red-500/10 rounded-lg text-gray-500 hover:text-red-500 transition-colors"
                         title="Delete"
                       >
                         <Trash2 size={16} />
                       </button>
                     </div>
                   </motion.div>
                 ))
               )}
             </AnimatePresence>
          </div>
        </div>
      </main>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #23252e; border-radius: 10px; }
      `}</style>
    </div>
  );
}
