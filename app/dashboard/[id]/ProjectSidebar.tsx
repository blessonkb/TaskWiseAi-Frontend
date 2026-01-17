"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  ListTodo, 
  MessageSquare, 
  BarChart3,
  ChevronLeft,
  Settings,
  Github,
  Users,
  Menu
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface ProjectSidebarProps {
  projectId: string;
  projectName: string;
}

export default function ProjectSidebar({ projectId, projectName }: ProjectSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  const menuItems = [
    { name: "Summary", icon: <LayoutDashboard size={18} />, path: `/dashboard/${projectId}` },
    { name: "Tasks", icon: <ListTodo size={18} />, path: `/dashboard/${projectId}/tasks` },
    { name: "Team", icon: <Users size={18} />, path: `/dashboard/${projectId}/team` },
    { name: "Chat", icon: <MessageSquare size={18} />, path: `/dashboard/${projectId}/chat` },
    { name: "Analytics", icon: <BarChart3 size={18} />, path: `/dashboard/${projectId}/chart` },
  ];

  return (
    <>
       {/* Mobile Toggle */}
       <button 
        onClick={() => setIsMobileOpen(true)}
        className="md:hidden fixed top-6 left-6 z-40 p-2 bg-[#12141a] border border-white/10 rounded-xl text-white shadow-xl"
      >
        <Menu size={24} />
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

      <aside className={`
        fixed md:sticky top-0 left-0 h-screen z-50
        w-[280px] bg-[#0c0d12] border-r border-white/5 flex flex-col shrink-0 
        transform transition-transform duration-300 ease-in-out
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        {/* Back to Home */}
        <div className="p-6">
          <Link 
            href="/dashboard"
            className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors group text-[10px] font-black uppercase tracking-widest"
          >
            <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>
        </div>

        {/* Project Info */}
        <div className="px-6 pb-8">
          <div className="p-4 bg-white/[0.03] border border-white/5 rounded-[24px] shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5b5dff] to-[#4a4bff] flex items-center justify-center text-white shadow-lg shadow-[#5b5dff]/20">
                <span className="font-black text-lg">{projectName.charAt(0).toUpperCase()}</span>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#5b5dff] mb-0.5">Project</p>
                <h2 className="text-[14px] font-black text-white truncate leading-tight tracking-tight">
                  {projectName}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-[#08090d] border border-white/5 rounded-xl">
               <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
               <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Live Workspace</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link key={item.name} href={item.path} onClick={() => setIsMobileOpen(false)}>
                <div 
                  className={`flex items-center gap-4 px-5 py-4 rounded-2xl cursor-pointer transition-all duration-300 group relative ${
                    isActive 
                      ? "bg-[#12141a] text-white border border-white/5 shadow-[0_0_20px_rgba(91,93,255,0.05)]" 
                      : "text-gray-500 hover:text-gray-200 hover:bg-white/[0.02]"
                  }`}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeProjNav"
                      className="absolute left-0 w-1 h-6 bg-[#5b5dff] rounded-r-full"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span className={`transition-colors duration-300 ${isActive ? "text-[#5b5dff]" : "text-gray-500 group-hover:text-gray-300"}`}>
                    {item.icon}
                  </span>
                  <span className="font-bold text-[13px] tracking-tight">{item.name}</span>
                  {isActive && <ChevronLeft size={14} className="ml-auto opacity-20 rotate-180" />}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* GitHub Shortcut */}
        <div className="p-6 mt-auto">
          <button className="w-full flex items-center gap-3 px-5 py-4 bg-[#12141a] border border-white/5 rounded-2xl text-slate-400 hover:text-white hover:border-[#5b5dff]/30 transition-all group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-[#5b5dff]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <Github size={18} className="relative z-10" />
            <div className="flex flex-col items-start relative z-10">
              <span className="text-[9px] font-black uppercase tracking-widest leading-none mb-1">Repository</span>
              <span className="text-[11px] font-bold text-slate-500 group-hover:text-slate-300 transition-colors">Connect Repo</span>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
