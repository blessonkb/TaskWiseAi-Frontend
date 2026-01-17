"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, User, Layers, Flag, X, Loader2, Plus } from "lucide-react";
import axios from "axios";

interface CreateTaskFormProps {
  projectId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateTaskForm({
  projectId,
  onClose,
  onSuccess
}: CreateTaskFormProps) {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedRole: "",
    estimatedType: "",
    priority: "medium",
    dueDate: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/tasks",
        {
          projectId,
          title: form.title,
          description: form.description,
          assignedRole: form.assignedRole,
          estimatedType: form.estimatedType,
          priority: form.priority,
          dueDate: form.dueDate,
          generatedByAI: false
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Task creation failed", err);
      alert("Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[12px]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-[#0c0d12] border border-white/5 w-full max-w-2xl max-h-[85vh] rounded-[28px] overflow-hidden shadow-2xl relative flex flex-col"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors bg-[#12141a]/50 border border-white/5"
        >
          <X size={18} />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          <div className="p-6 sm:p-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {/* Header */}
              <header className="mb-6">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-0.5 bg-[#5b5dff] rounded-full"></span>
                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#5b5dff]">
                    New Directive
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white tracking-tight">
                  Create Task
                </h2>
              </header>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Task Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                    Task Title
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Build Login UI"
                    className="w-full bg-[#12141a] border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-[#5b5dff]/50 text-white font-bold text-sm transition-all"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    rows={2}
                    placeholder="Short description..."
                    className="w-full bg-[#12141a] border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-[#5b5dff]/50 text-white font-bold text-sm resize-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* Due Date */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                      Target Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                      <input
                        type="date"
                        value={form.dueDate}
                        onChange={(e) =>
                          setForm({ ...form, dueDate: e.target.value })
                        }
                        className="w-full bg-[#12141a] border border-white/5 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#5b5dff]/50 text-white font-bold text-sm transition-all"
                      />
                    </div>
                  </div>

                  {/* Priority */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                      Priority
                    </label>
                    <div className="relative">
                      <Flag className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                      <select
                        value={form.priority}
                        onChange={(e) =>
                          setForm({ ...form, priority: e.target.value })
                        }
                        className="w-full bg-[#12141a] border border-white/5 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#5b5dff]/50 text-white font-bold text-sm transition-all appearance-none cursor-pointer"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Operator */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                      Operator
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                      <input
                        value={form.assignedRole}
                        onChange={(e) =>
                          setForm({ ...form, assignedRole: e.target.value })
                        }
                        placeholder="e.g., Alice (Frontend)"
                        className="w-full bg-[#12141a] border border-white/5 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#5b5dff]/50 text-white font-bold text-sm transition-all"
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                      Category
                    </label>
                    <div className="relative">
                      <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                      <input
                        value={form.estimatedType}
                        onChange={(e) =>
                          setForm({ ...form, estimatedType: e.target.value })
                        }
                        placeholder="frontend / backend / design"
                        className="w-full bg-[#12141a] border border-white/5 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#5b5dff]/50 text-white font-bold text-sm transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/5 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-[#5b5dff]/25 hover:shadow-[#5b5dff]/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin" size={16} />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        Create Task
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>

        {/* Custom Scrollbar Styles */}
        <style jsx>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(91, 93, 255, 0.2);
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(91, 93, 255, 0.4);
          }
        `}</style>
      </motion.div>
    </div>
  );
}
