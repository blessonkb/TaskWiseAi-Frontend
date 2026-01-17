"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Github, Mail, Plus, X, Sparkles, Loader2 } from "lucide-react";
import axios from "axios";

interface TeamMember {
  email: string;
  role: string;
}

interface CreateProjectFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateProjectForm({ onClose, onSuccess }: CreateProjectFormProps) {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Form, 2: Generating
  const [form, setForm] = useState({
    name: "",
    description: "",
    deadline: "",
    githubRepo: "",
    members: [] as TeamMember[],
  });

  const [newMember, setNewMember] = useState({ email: "", role: "" });
  const [showAddMember, setShowAddMember] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleAddMember = () => {
    if (newMember.email && newMember.role) {
      if (!validateEmail(newMember.email)) {
        alert("Please enter a valid email address");
        return;
      }
      
      // Check for duplicates
      if (form.members.some(m => m.email.toLowerCase() === newMember.email.toLowerCase())) {
        alert("This email has already been added");
        return;
      }
      
      setForm({ ...form, members: [...form.members, newMember] });
      setNewMember({ email: "", role: "" });
      setShowAddMember(false);
    }
  };

  const removeMember = (index: number) => {
    setForm({
      ...form,
      members: form.members.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // 1. Create Project
      const projectRes = await axios.post(
        "http://localhost:5000/projects",
        {
          name: form.name,
          description: form.description,
          deadline: form.deadline,
          githubRepo: form.githubRepo,
          collaborators: form.members,
        },
        config
      );

      const projectId = projectRes.data._id;

      // 2. Trigger AI Generation
      setStep(2);
      await axios.post(
        "http://localhost:5000/ai/generate",
        {
          projectId,
          description: form.description,
          deadline: form.deadline,
          teamMembers: form.members,
        },
        config
      );

      onSuccess();
    } catch (err: any) {
      console.error("Project creation error:", err);
      setError(err.response?.data?.message || "Something went wrong. Please check your inputs.");
      setLoading(false);
      setStep(1);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[12px]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-[#0c0d12] border border-white/5 w-full max-w-2xl max-h-[90vh] rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col"
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors z-[110] bg-[#12141a]/50 backdrop-blur-md border border-white/5 shadow-xl"
        >
          <X size={20} />
        </button>

        <div className="p-10 overflow-y-auto flex-1 custom-scrollbar">
          <style jsx>{`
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
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: rgba(91, 93, 255, 0.3);
            }
          `}</style>
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <header className="mb-10">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-1 bg-[#5b5dff] rounded-full"></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#5b5dff]">New Workspace</span>
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tight">Initiate Project</h2>
                </header>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-gray-500 ml-1">Project Name</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g., AI Analytics Dashboard"
                      className="w-full bg-[#12141a] border border-white/5 rounded-2xl px-6 py-4 outline-none focus:border-[#5b5dff]/50 transition-all text-white font-bold"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-gray-500 ml-1">Project Description</label>
                    <textarea
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={4}
                      placeholder="Describe what you want to build in detail. The AI will use this to generate tasks..."
                      className="w-full bg-[#12141a] border border-white/5 rounded-2xl px-6 py-4 outline-none focus:border-[#5b5dff]/50 transition-all text-white font-bold resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase tracking-widest text-gray-500 ml-1">Deadline</label>
                      <div className="relative">
                        <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                          type="date"
                          value={form.deadline}
                          onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                          className="w-full bg-[#12141a] border border-white/5 rounded-2xl pl-12 pr-6 py-4 outline-none focus:border-[#5b5dff]/50 transition-all text-white font-bold"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase tracking-widest text-gray-500 ml-1">GitHub Repository (Optional)</label>
                      <div className="relative">
                        <Github className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                          value={form.githubRepo}
                          onChange={(e) => setForm({ ...form, githubRepo: e.target.value })}
                          placeholder="username/repo"
                          className="w-full bg-[#12141a] border border-white/5 rounded-2xl pl-12 pr-6 py-4 outline-none focus:border-[#5b5dff]/50 transition-all text-white font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[11px] font-black uppercase tracking-widest text-gray-500 ml-1">Team Members (Optional)</label>
                    <p className="text-[10px] text-gray-600 ml-1 -mt-2">Invite collaborators by email. They'll receive an invitation to join.</p>
                    <div className="flex flex-wrap gap-3 items-center">
                      {form.members.map((member, i) => (
                        <div key={i} className="flex items-center gap-2 bg-[#1a1b24] border border-white/5 px-4 py-2 rounded-xl group">
                          <Mail size={12} className="text-[#5b5dff]" />
                          <span className="text-xs font-bold text-white">{member.email}</span>
                          <span className="text-[9px] font-black uppercase text-[#5b5dff] bg-[#5b5dff]/10 px-1.5 py-0.5 rounded-md">{member.role}</span>
                          <button
                            type="button"
                            onClick={() => removeMember(i)}
                            className="text-gray-600 hover:text-white transition-colors"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}

                      {showAddMember ? (
                        <div className="flex items-center gap-2 bg-[#1a1b24] p-2 rounded-2xl border border-[#5b5dff]/30 ring-4 ring-[#5b5dff]/5 animate-in slide-in-from-left-2 duration-300">
                          <input
                            autoFocus
                            type="email"
                            placeholder="Email"
                            value={newMember.email}
                            onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                            className="bg-transparent border-none outline-none text-xs text-white px-2 w-32 font-bold"
                          />
                          <div className="w-px h-4 bg-white/10" />
                          <input
                            placeholder="Role"
                            value={newMember.role}
                            onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                            className="bg-transparent border-none outline-none text-xs text-white px-2 w-24 font-bold"
                          />
                          <button
                            type="button"
                            onClick={handleAddMember}
                            className="p-1.5 bg-[#5b5dff] text-white rounded-lg hover:bg-[#4a4bff]"
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowAddMember(false)}
                            className="p-1.5 hover:bg-white/5 text-gray-500 rounded-lg"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowAddMember(true)}
                          className="flex items-center gap-2 text-[#5b5dff] hover:text-[#7c7dff] transition-colors font-black text-[11px] uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-[#5b5dff]/5"
                        >
                          <Plus size={14} />
                          Add Member
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-3 bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white px-8 py-4 px-10 rounded-[20px] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#5b5dff]/25 hover:shadow-[#5b5dff]/40 transition-all disabled:opacity-50"
                    >
                      {loading ? (
                        <Loader2 className="animate-spin" size={18} />
                      ) : (
                        <Sparkles size={18} />
                      )}
                      Generate Plan with AI
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="generating"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="relative mb-10">
                  <div className="w-24 h-24 rounded-full border-4 border-white/5 border-t-[#5b5dff] animate-spin" />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#5b5dff]" size={32} />
                </div>
                <h2 className="text-3xl font-black text-white mb-4 tracking-tight">AI Orchestrating Tasks...</h2>
                <p className="text-gray-500 font-bold max-w-sm leading-relaxed">
                  Our intelligence is analyzing your project requirements and distributing work based on team roles.
                </p>
                <div className="mt-12 flex gap-2">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                      className="w-2 h-2 rounded-full bg-[#5b5dff]"
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[12px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#0c0d12] border border-red-500/20 w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl relative p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mx-auto mb-6">
                <X size={32} />
              </div>
              <h3 className="text-xl font-black text-white mb-2 tracking-tight">Deployment Failed</h3>
              <p className="text-gray-500 text-sm font-bold mb-8 leading-relaxed">
                {error}
              </p>
              <button
                onClick={() => setError(null)}
                className="w-full py-4 rounded-2xl bg-[#12141a] text-white font-black text-[10px] uppercase tracking-widest hover:bg-white/5 transition-colors border border-white/5"
              >
                Go Back
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
