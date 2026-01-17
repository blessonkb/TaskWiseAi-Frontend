"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Zap, 
  Users, 
  Github as GithubIcon, 
  Calendar, 
  Activity,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import axios from "axios";

export default function ProjectSummary() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [projRes, tasksRes] = await Promise.all([
          axios.get(`http://localhost:5000/projects/${id}`, config),
          axios.get(`http://localhost:5000/tasks/project/${id}`, config)
        ]);
        setProject(projRes.data);
        setTasks(tasksRes.data);
      } catch (err) {
        console.error("Summary Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const completedTasks = tasks.filter(t => t.status === 'completed' || t.status === 'done').length;
  const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  if (loading) return null;

  return (
    <div className="flex-1 p-8 overflow-auto custom-scrollbar">
      <header className="mb-12">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#5b5dff]">Workspace Summary</span>
          <div className="h-px flex-1 bg-white/5" />
        </div>
        <h1 className="text-4xl font-black tracking-tight text-white mb-4">
          Project Dashboard
        </h1>
        <p className="text-slate-500 max-w-2xl font-medium leading-relaxed">
          Overview of the technical directives, team velocity, and synchronization status for <span className="text-white">{project?.name}</span>.
        </p>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Stats Grid */}
        <div className="col-span-12 lg:col-span-8 grid grid-cols-3 gap-6">
          {[
            { label: "Total Directives", value: tasks.length, icon: <Zap size={20} className="text-[#5b5dff]" />, bg: "bg-[#5b5dff]/10" },
            { label: "Completed", value: completedTasks, icon: <CheckCircle2 size={20} className="text-emerald-400" />, bg: "bg-emerald-500/10" },
            { label: "Completion Rate", value: `${progress}%`, icon: <Activity size={20} className="text-indigo-400" />, bg: "bg-indigo-500/10" },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/[0.03] border border-white/5 p-6 rounded-[32px] relative overflow-hidden group"
            >
              <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black text-white capitalize">{stat.value}</h3>
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                {stat.icon}
              </div>
            </motion.div>
          ))}

          {/* Large Progress Card */}
          <div className="col-span-3 bg-[#12141a] border border-white/5 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-black text-white mb-1">Project Velocity</h3>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Execution Roadmap Status</p>
              </div>
              <div className="text-right">
                <span className="text-4xl font-black text-[#5b5dff]">{progress}%</span>
              </div>
            </div>
            
            <div className="h-4 w-full bg-[#08090d] rounded-full overflow-hidden border border-white/5 shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] rounded-full shadow-[0_0_20px_rgba(91,93,255,0.4)]"
              />
            </div>

            <div className="mt-8 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#5b5dff]" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronized Code</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-slate-700" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Backlog Directives</span>
                </div>
              </div>
              <ShieldCheck size={18} className="text-slate-800" />
            </div>
          </div>
        </div>

        {/* Sidebar Cards */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* GitHub Card */}
          <div className="bg-[#0c0d12] border border-white/5 p-6 rounded-[32px] group hover:border-[#5b5dff]/20 transition-all">
            <div className="flex items-center justify-between mb-6">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white">
                <GithubIcon size={20} />
              </div>
              <ArrowUpRight size={16} className="text-slate-700 group-hover:text-white transition-colors" />
            </div>
            <h4 className="font-black text-white mb-1">Repository Details</h4>
            <p className="text-[12px] font-medium text-slate-500 mb-6 truncate">{project?.githubRepo || "No repository linked"}</p>
            <button className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-300 transition-all">
              Manage Connection
            </button>
          </div>

          {/* Team Members */}
          <div className="bg-[#12141a] border border-white/5 p-6 rounded-[32px]">
            <div className="flex items-center justify-between mb-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#5b5dff]">Security Perimeter</span>
              <Users size={16} className="text-slate-600" />
            </div>
            <h4 className="font-black text-white mb-4">Active Collaborators</h4>
            <div className="space-y-4">
              {project?.collaborators?.map((m: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-2 bg-white/[0.02] rounded-2xl border border-white/5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-black text-[10px]">
                    {m.name?.charAt(0) || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold text-white truncate">{m.name || m.email}</p>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">{m.role}</p>
                  </div>
                </div>
              ))}
              {(!project?.collaborators || project.collaborators.length === 0) && (
                <div className="text-center py-4 border border-dashed border-white/5 rounded-2xl">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-700">Solo Operator</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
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
