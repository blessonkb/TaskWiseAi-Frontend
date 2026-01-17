"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  PlusCircle, 
  MessageSquare, 
  Bell, 
  Settings, 
  ChevronRight,
  LogOut
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import { io } from "socket.io-client";

interface SidebarProps {
  user: any;
  onCreateProject?: () => void;
}

export default function Sidebar({ user, onCreateProject }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        
        const res = await axios.get("http://localhost:5000/notifications/unread/count", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUnreadCount(res.data.count);
      } catch (e) {
        console.error("Failed to fetch notification count", e);
      }
    };
    
    fetchUnread();

    const token = localStorage.getItem("token");
    if (token) {
      const socket = io("http://localhost:5000", { auth: { token } });
      socket.on("notification", () => {
        setUnreadCount(prev => prev + 1);
      });
      return () => { socket.disconnect(); };
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const menuItems = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/dashboard", active: pathname === "/dashboard" },
    { name: "Create Project", icon: <PlusCircle size={20} />, onClick: onCreateProject },
    { name: "Chat", icon: <MessageSquare size={20} />, path: "/dashboard/chat", active: pathname === "/dashboard/chat" },
    { name: "Notifications", icon: <Bell size={20} />, path: "/dashboard/notifications", badge: unreadCount > 0 ? unreadCount : undefined, active: pathname === "/dashboard/notifications" },
  ];

  const renderItem = (item: any) => {
    const content = (
      <div 
        className={`flex items-center gap-4 px-5 py-4 rounded-2xl cursor-pointer transition-all duration-300 group relative ${
          item.active 
            ? "bg-[#12141a] text-white border border-white/5 shadow-[0_0_20px_rgba(91,93,255,0.05)]" 
            : "text-gray-500 hover:text-white hover:bg-white/[0.02]"
        }`}
        onClick={item.onClick}
      >
        {item.active && (
          <motion.div 
            layoutId="activeNav"
            className="absolute left-0 w-1.5 h-6 bg-[#5b5dff] rounded-r-full"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
        <span className={`transition-colors duration-300 ${item.active ? "text-[#5b5dff]" : "text-gray-500 group-hover:text-gray-300"}`}>
          {item.icon}
        </span>
        <span className="font-bold text-[14px] tracking-tight">{item.name}</span>
        {item.badge && (
          <span className="ml-auto w-5 h-5 bg-[#5b5dff] text-white text-[10px] flex items-center justify-center rounded-full font-black shadow-lg shadow-[#5b5dff]/20 border border-white/10">
            {item.badge}
          </span>
        )}
      </div>
    );

    if (item.path) {
      return (
        <Link key={item.name} href={item.path} onClick={() => setIsMobileOpen(false)}>
          {content}
        </Link>
      );
    }

    return (
      <div key={item.name} onClick={() => { item.onClick && item.onClick(); setIsMobileOpen(false); }}>
        {content}
      </div>
    );
  };



  return (
    <>
      {/* Mobile Toggle */}
      <button 
        onClick={() => setIsMobileOpen(true)}
        className="md:hidden fixed top-6 left-6 z-40 p-2 bg-[#12141a] border border-white/10 rounded-xl text-white shadow-xl"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
      </button>

      {/* Backdrop */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Aside */}
      <aside 
        className={`
          fixed md:sticky top-0 left-0 h-screen z-50
          w-[280px] bg-[#0c0d12] border-r border-[#1a1b24] flex flex-col shrink-0 
          transform transition-transform duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Brand */}
        <div className="p-8 pb-10 flex items-center gap-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative w-12 h-12 bg-[#12141a] rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl">
              <img src="/logo.png" alt="TaskWise AI" className="w-8 h-8 object-contain" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold bg-gradient-to-r from-white via-white to-gray-500 bg-clip-text text-transparent tracking-tight leading-none">
              TaskWise <span className="text-[#5b5dff]">AI</span>
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-black mt-1">Workspace</span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {menuItems.map(renderItem)}
        </nav>

        {/* User Footer */}
        <div className="p-6 mt-auto">
          <div className="bg-[#12141a] border border-white/5 p-4 rounded-[24px] flex items-center gap-4 group cursor-pointer hover:border-[#5b5dff]/30 transition-all duration-300 shadow-xl">
            <Link href="/user" className="flex items-center gap-4 flex-1 overflow-hidden">
              <div className="relative">
                <div className="w-11 h-11 rounded-2xl bg-[#5b5dff]/10 flex items-center justify-center text-[#5b5dff] border border-[#5b5dff]/20 text-lg font-black shrink-0 shadow-inner">
                  {user?.fullName?.charAt(0) || "U"}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-[#12141a] rounded-full"></div>
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-black text-white truncate group-hover:text-[#5b5dff] transition-colors tracking-tight">
                  {user?.fullName || "Loading..."}
                </div>
                <div className="text-[10px] text-gray-500 truncate font-black uppercase tracking-widest mt-0.5">Admin Account</div>
              </div>
            </Link>
            <div className="flex flex-col gap-2.5">
              <Link href="/user">
                <Settings size={16} className="text-gray-600 hover:text-white cursor-pointer transition-colors duration-300" />
              </Link>
              <LogOut size={16} onClick={handleLogout} className="text-gray-600 hover:text-red-500 cursor-pointer transition-colors duration-300" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
