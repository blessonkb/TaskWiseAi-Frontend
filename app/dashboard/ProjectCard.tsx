"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MoreVertical, ArrowRight, Clock, Trash2, Edit2, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import axios from "axios";

interface ProjectCardProps {
  project: any;
  onRefresh?: () => void;
}

export default function ProjectCard({ project, onRefresh }: ProjectCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/projects/${project._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (onRefresh) onRefresh();
    } catch (err: any) {
      console.error("Delete error:", err);
      setErrorMsg(err.response?.data?.message || "Failed to delete project. Please try again.");
      setShowError(true);
    }
  };
  // Calculate real progress
  const progress = project.totalTasks > 0 
    ? Math.round((project.completedTasks / project.totalTasks) * 100) 
    : 0;

  return (
    <motion.div 
      whileHover={{ y: -4, boxShadow: "0 15px 30px -15px rgba(0,0,0,0.5)" }}
      className="bg-[#12141a] border border-white/5 p-5 rounded-[24px] group relative transition-all duration-300 flex flex-col h-full"
    >
      <div className="flex items-start justify-between mb-5">
        <div className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.1em] border ${
          project.status === "active" 
            ? "bg-green-500/5 text-green-400 border-green-500/10" 
            : "bg-[#5b5dff]/5 text-[#5b5dff] border-[#5b5dff]/10"
        }`}>
          {project.status || "active"}
        </div>
        
        <div className="relative" ref={menuRef}>
          <button 
            onClick={(e) => {
              e.preventDefault();
              setShowMenu(!showMenu);
            }}
            className="text-gray-700 hover:text-white transition-colors p-1 hover:bg-white/5 rounded-md"
          >
            <MoreVertical size={16} />
          </button>

          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="absolute right-0 mt-2 w-48 bg-[#1a1b24] border border-white/10 rounded-xl shadow-2xl z-[50] overflow-hidden"
              >
                <div className="p-1.5 flex flex-col gap-1">
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      setShowMenu(false);
                      setShowModal(true);
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 text-[11px] font-black uppercase tracking-widest text-red-500/80 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all text-left w-full"
                  >
                    <Trash2 size={14} />
                    Delete Project
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[12px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="bg-[#0c0d12] border border-white/5 w-full max-w-sm rounded-[32px] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] relative p-8 text-center"
            >
              <button 
                onClick={() => setShowModal(false)}
                className="absolute top-6 right-6 p-1.5 rounded-lg hover:bg-white/5 text-gray-700 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>

              <div className="w-20 h-20 bg-red-500/10 rounded-[24px] flex items-center justify-center text-red-500 mx-auto mb-8 border border-red-500/10 shadow-[inner_0_0_20px_rgba(239,68,68,0.1)]">
                <Trash2 size={36} strokeWidth={1.5} />
              </div>
              
              <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Delete Project?</h3>
              <p className="text-gray-500 text-[13px] font-bold mb-10 leading-relaxed px-4">
                This action is <span className="text-red-500/80">irreversible</span>. All data associated with <span className="text-white">"{project.name}"</span> will be permanently erased.
              </p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    handleDelete();
                    setShowModal(false);
                  }}
                  className="w-full py-4.5 rounded-2xl bg-red-500 text-white font-black text-[11px] uppercase tracking-[0.2em] hover:bg-red-600 transition-all shadow-xl shadow-red-500/20 active:scale-[0.98]"
                >
                  Confirm Deletion
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full py-4.5 rounded-2xl bg-transparent text-gray-500 font-black text-[11px] uppercase tracking-[0.2em] hover:text-white transition-colors border border-white/5 hover:bg-white/5"
                >
                  Keep Project
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showError && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[12px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#0c0d12] border border-red-500/20 w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl relative p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mx-auto mb-6">
                <X size={32} />
              </div>
              <h3 className="text-xl font-black text-white mb-2 tracking-tight">Operation Failed</h3>
              <p className="text-gray-500 text-sm font-bold mb-8 leading-relaxed">
                {errorMsg}
              </p>
              <button
                onClick={() => setShowError(false)}
                className="w-full py-4 rounded-2xl bg-[#12141a] text-white font-black text-[10px] uppercase tracking-widest hover:bg-white/5 transition-colors border border-white/5"
              >
                Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="mb-5 flex-1">
        <h3 className="text-lg font-black text-white mb-2 tracking-tight group-hover:text-[#5b5dff] transition-colors duration-300 line-clamp-1">
          {project.name}
        </h3>
        <p className="text-gray-500 text-[13px] leading-relaxed font-bold opacity-80 group-hover:opacity-100 transition-opacity line-clamp-2">
          {project.description}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-gray-500">
          <span>Progress</span>
          <span className="text-white bg-white/5 px-1.5 py-0.5 rounded border border-white/5">{progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className={`h-full rounded-full ${
              progress === 100 ? "bg-gradient-to-r from-[#5b5dff] to-[#8b8dff]" : "bg-[#5b5dff]"
            }`}
          />
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between">
        <div className="flex -space-x-2.5">
          {project.collaborators && project.collaborators.length > 0 ? (
            project.collaborators.slice(0, 4).map((m: any, i: number) => (
              <div 
                key={i} 
                className="w-7 h-7 rounded-lg bg-[#0c0d12] border border-white/5 flex items-center justify-center text-[8px] font-black text-gray-400 ring-4 ring-[#12141a] uppercase overflow-hidden"
                title={m.name || m.email}
              >
                {m.name?.substring(0, 2) || m.email?.substring(0, 2) || "??"}
              </div>
            ))
          ) : (
            <div className="w-7 h-7 rounded-lg bg-[#0c0d12] border border-white/5 flex items-center justify-center text-[8px] font-black text-gray-400 ring-4 ring-[#12141a]">
              PO
            </div>
          )}
          {project.collaborators?.length > 4 && (
            <div className="w-7 h-7 rounded-lg bg-[#0c0d12] border border-white/5 flex items-center justify-center text-[8px] font-black text-gray-400 ring-4 ring-[#12141a]">
              +{project.collaborators.length - 4}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-1.5 text-gray-500 text-[9px] font-black uppercase tracking-wider">
          <Clock size={12} className="text-[#5b5dff]" />
          <span>{project.totalTasks || 0} Tasks</span>
        </div>
      </div>

      <Link 
        href={`/dashboard/${project._id}`}
        className="w-full mt-6 py-3.5 bg-[#1a1b24] hover:bg-[#5b5dff] text-white rounded-[16px] flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest transition-all duration-500 shadow-lg hover:shadow-[#5b5dff]/20 active:scale-[0.98] border border-white/5"
      >
        Manage
        <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
      </Link>
    </motion.div>
  );
}
