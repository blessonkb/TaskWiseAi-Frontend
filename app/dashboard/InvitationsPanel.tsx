"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Check, X, Clock, Sparkles } from "lucide-react";
import axios from "axios";

interface Invitation {
  _id: string;
  projectName: string;
  inviterName: string;
  inviterEmail: string;
  role: string;
  invitedAt: string;
  status: string;
}

export default function InvitationsPanel() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchInvitations = async () => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get("http://localhost:5000/invitations/pending", config);
      setInvitations(res.data);
    } catch (err) {
      console.error("Failed to fetch invitations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleAccept = async (invitationId: string) => {
    setProcessingId(invitationId);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`http://localhost:5000/invitations/${invitationId}/accept`, {}, config);
      
      // Remove from list
      setInvitations(prev => prev.filter(inv => inv._id !== invitationId));
      
      // Refresh the page to show new project
      window.location.reload();
    } catch (err: any) {
      console.error("Failed to accept invitation:", err);
      alert(err.response?.data?.message || "Failed to accept invitation");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (invitationId: string) => {
    setProcessingId(invitationId);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`http://localhost:5000/invitations/${invitationId}/reject`, {}, config);
      
      // Remove from list
      setInvitations(prev => prev.filter(inv => inv._id !== invitationId));
    } catch (err: any) {
      console.error("Failed to reject invitation:", err);
      alert(err.response?.data?.message || "Failed to reject invitation");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return null;
  }

  if (invitations.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-[#5b5dff]/10 border border-[#5b5dff]/20 rounded-2xl flex items-center justify-center">
          <Mail size={20} className="text-[#5b5dff]" />
        </div>
        <div>
          <h2 className="text-xl font-black text-white tracking-tight">Pending Invitations</h2>
          <p className="text-[11px] text-gray-500 font-bold">You have {invitations.length} pending project invitation{invitations.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {invitations.map((invitation) => (
            <motion.div
              key={invitation._id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0c0d12] border border-white/5 rounded-[24px] p-6 hover:border-[#5b5dff]/20 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-black text-white mb-1 tracking-tight">{invitation.projectName}</h3>
                  <p className="text-[11px] text-gray-500 font-bold">
                    Invited by <span className="text-[#5b5dff]">{invitation.inviterName}</span>
                  </p>
                </div>
                <div className="w-8 h-8 bg-[#5b5dff]/10 rounded-xl flex items-center justify-center">
                  <Sparkles size={16} className="text-[#5b5dff]" />
                </div>
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-gray-600" />
                  <span className="text-[11px] text-gray-400 font-bold">{invitation.inviterEmail}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#5b5dff] bg-[#5b5dff]/10 px-2 py-1 rounded-md">
                    {invitation.role}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-gray-600" />
                  <span className="text-[10px] text-gray-500 font-bold">
                    {new Date(invitation.invitedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleAccept(invitation._id)}
                  disabled={processingId === invitation._id}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-[#5b5dff]/20 hover:shadow-[#5b5dff]/40 transition-all disabled:opacity-50"
                >
                  <Check size={14} />
                  Accept
                </button>
                <button
                  onClick={() => handleReject(invitation._id)}
                  disabled={processingId === invitation._id}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/5 text-white px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all disabled:opacity-50"
                >
                  <X size={14} />
                  Decline
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
