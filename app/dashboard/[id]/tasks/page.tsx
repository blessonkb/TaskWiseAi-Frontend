"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Plus, 
  Sparkles, 
  Clock, 
  ChevronRight,
  Layers,
  Zap, 
  Calendar,
  MoreHorizontal
} from "lucide-react";
import axios from "axios";
import CreateTaskForm from "./taskform";

export default function TasksPortal() {
  const { id } = useParams();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showTaskForm, setShowTaskForm] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const tasksRes = await axios.get(`http://localhost:5000/tasks/project/${id}`, config);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error("Tasks Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusUpdate = async (taskId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      await axios.put(`http://localhost:5000/tasks/${taskId}`, { status: newStatus }, config);
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
    } catch (err) {
      console.error("Status Update error:", err);
    }
  };

  const handleDoneToggle = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === "done" ? "todo" : "done";
    handleStatusUpdate(taskId, newStatus);
  };

  const handleAISync = async () => {
    setSyncing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const projRes = await axios.get(`http://localhost:5000/projects/${id}`, config);
      const project = projRes.data;

      await axios.post(`http://localhost:5000/ai/generate`, {
        projectId: id,
        description: project.description,
        deadline: project.deadline,
        teamMembers: project.collaborators
      }, config);

      await fetchData();
    } catch (err: any) {
      console.error("AI Sync error:", err);
      alert(err.response?.data?.message || "Failed to generate AI plan.");
    } finally {
      setSyncing(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "done":
      case "completed":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "in-progress":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "review":
        return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const filteredTasks = tasks.filter(task => 
    (task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.assignedRole?.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (activeTab === "all" || task.status?.toLowerCase() === activeTab)
  );

  return (
    <div className="flex-1 p-8 flex flex-col min-h-0 bg-[#08090d]">
      <header className="mb-8 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-white/[0.03] border border-white/5 rounded-[20px] flex items-center justify-center text-[#5b5dff]">
              <Layers size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#5b5dff]">Mission Control</span>
                <ChevronRight size={10} className="text-slate-600" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Technical Directives</span>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white">Project Backlog</h1>
            </div>
          </div>

          <div className="flex gap-3">
             <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAISync}
                disabled={syncing}
                className="flex items-center gap-2 px-6 py-4 bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 rounded-2xl transition-all disabled:opacity-50 group shadow-xl"
              >
                <Sparkles size={16} className={`text-[#5b5dff] ${syncing ? "animate-spin" : ""}`} />
                <span className="font-black text-[11px] uppercase tracking-widest text-slate-200">
                  {syncing ? "Optimizing..." : "AI Intelligence"}
                </span>
              </motion.button>

               <motion.button 
                whileHover={{ scale: 1.02, translateY: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowTaskForm(true)} 
                className="flex items-center gap-3 px-8 py-4 bg-gradient-to-br from-[#5b5dff] to-[#4a4bff] hover:shadow-[0_10px_30px_rgba(91,93,255,0.3)] text-white rounded-2xl transition-all border border-white/10"
              >
                <Plus size={20} />
                <span className="font-black text-[11px] uppercase tracking-widest">New Directive</span>
              </motion.button>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 shrink-0 z-10">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#5b5dff] transition-colors" size={16} />
            <input 
              type="text"
              placeholder="Filter by title or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/[0.02] border border-white/5 rounded-2xl pl-12 pr-6 py-4 w-80 outline-none focus:border-[#5b5dff]/40 focus:bg-white/[0.04] transition-all text-[13px] font-semibold text-white placeholder:text-slate-600 shadow-inner"
            />
          </div>

          <div className="flex items-center bg-white/[0.02] rounded-2xl border border-white/5 p-1 gap-1">
            {['all', 'todo', 'in-progress', 'done'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTab === tab ? "bg-[#5b5dff] text-white shadow-lg shadow-[#5b5dff]/20" : "text-slate-500 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-emerald-400 text-[9px] font-black uppercase tracking-widest">
              <Zap size={12} />
              {tasks.length} Active Directives
           </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="flex-1 min-h-0 bg-[#0c0d12]/50 border border-white/5 rounded-[40px] overflow-hidden flex flex-col shadow-2xl relative backdrop-blur-3xl">
        <div className="overflow-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-20">
              <tr className="bg-[#0c0d12] border-b border-white/5">
                <th className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-slate-600 w-12 text-center">Done</th>
                <th className="py-6 px-8 text-[10px] font-black uppercase tracking-widest text-slate-600">Directive</th>
                <th className="py-6 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">Category</th>
                <th className="py-6 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600 text-center">Priority</th>
                <th className="py-6 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">Operator</th>
                <th className="py-6 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600 text-center">Status</th>
                <th className="py-6 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">Timeline</th>
                <th className="py-6 px-8 text-right"></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filteredTasks.length > 0 ? filteredTasks.map((task) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={task._id} 
                    className="group border-b border-white/[0.02] last:border-0 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-7 px-8 text-center">
                       <button 
                         onClick={() => handleDoneToggle(task._id, task.status)}
                         className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                           task.status === 'done' || task.status === 'completed'
                             ? "bg-[#5b5dff] border-[#5b5dff] text-white shadow-[0_0_15px_rgba(91,93,255,0.4)]"
                             : "bg-white/5 border-white/10 text-transparent hover:border-[#5b5dff]/50"
                         }`}
                       >
                         <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                         </svg>
                       </button>
                    </td>
                    <td className="py-7 px-8 max-w-sm">
                      <div className="flex flex-col gap-1">
                        <span className={`text-[14px] font-bold transition-all ${task.status === 'done' ? 'text-slate-500 line-through' : 'text-white'}`}>{task.title}</span>
                        <span className="text-[11px] font-medium text-slate-500 line-clamp-1">{task.description}</span>
                      </div>
                    </td>
                    <td className="py-7 px-4">
                       <span className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400">
                          {task.estimatedType || "General"}
                       </span>
                    </td>
                    <td className="py-7 px-4 text-center">
                       <span className={`px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest border ${
                         task.priority === 'high' 
                           ? "bg-rose-500/10 text-rose-500 border-rose-500/20"
                           : task.priority === 'medium'
                             ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                             : "bg-slate-500/10 text-slate-500 border-slate-500/20"
                       }`}>
                          {task.priority || "Low"}
                       </span>
                    </td>
                    <td className="py-7 px-4">
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-[10px]">
                            {task.assignedRole?.charAt(0) || "A"}
                         </div>
                         <div className="min-w-0">
                            <p className="text-[12px] font-bold text-slate-300 truncate">{task.assignedRole || "AI Agent"}</p>
                            <p className="text-[9px] font-black text-slate-600 uppercase tracking-tighter">Assigned Personnel</p>
                         </div>
                      </div>
                    </td>
                    <td className="py-7 px-4 text-center">
                       <button 
                         onClick={() => {
                           const statuses = ["todo", "in-progress", "review", "done"];
                           const currentIndex = statuses.indexOf(task.status?.toLowerCase() || "todo");
                           const nextStatus = statuses[(currentIndex + 1) % statuses.length];
                           handleStatusUpdate(task._id, nextStatus);
                         }}
                         className={`px-3 py-1.5 border rounded-lg text-[9px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 ${getStatusStyle(task.status)}`}
                       >
                          {task.status}
                       </button>
                    </td>
                    <td className="py-7 px-4">
                       <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black tracking-widest uppercase">
                             <Clock size={12} className="text-slate-700" />
                             Started: {new Date(task.createdAt).toLocaleDateString()}
                          </div>
                          {task.completionDate ? (
                            <div className="flex items-center gap-2 text-[#5b5dff] text-[10px] font-black tracking-widest uppercase">
                               <Calendar size={12} className="text-[#5b5dff]" />
                               Target: {new Date(task.completionDate).toLocaleDateString()}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black tracking-widest uppercase opacity-50">
                               <Calendar size={12} className="text-slate-700" />
                               No Target Set
                            </div>
                          )}
                       </div>
                    </td>
                    <td className="py-7 px-8 text-right">
                       <button className="p-2 text-slate-700 hover:text-white transition-colors">
                          <MoreHorizontal size={18} />
                       </button>
                    </td>
                  </motion.tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="py-32 text-center">
                       <div className="flex flex-col items-center gap-4">
                          <div className="w-20 h-20 bg-white/[0.02] border border-white/5 rounded-[30px] flex items-center justify-center text-slate-800">
                             <Zap size={40} />
                          </div>
                          <p className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-600">No active directives found</p>
                          <button 
                            onClick={handleAISync}
                            className="text-[#5b5dff] text-[10px] font-black uppercase tracking-widest hover:underline"
                          >
                            Invoke AI Optimizer
                          </button>
                       </div>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

       {/* Task Form Modal */}
       <AnimatePresence>
         {showTaskForm && (
           <CreateTaskForm
             projectId={id as string}
             onClose={() => setShowTaskForm(false)}
             onSuccess={() => {
               fetchData();
               setShowTaskForm(false);
             }}
           />
         )}
       </AnimatePresence>

       <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(91, 93, 255, 0.1);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
