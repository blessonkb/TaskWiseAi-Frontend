"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar";
import axios from "axios";
import { MessageSquare, ArrowRight } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function ChatHubPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [projRes, userRes] = await Promise.all([
           axios.get("http://localhost:5000/projects", config),
           axios.get("http://localhost:5000/profile", config)
        ]);
        setProjects(projRes.data);
        setUser(userRes.data);
      } catch (e) {
        console.error(e);
      }
    };
    fetch();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#08090d] text-gray-200 font-sans">
      <Sidebar user={user} />
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-black text-white mb-8">Team Chats</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p, i) => (
             <Link key={p._id} href={`/dashboard/${p._id}/chat`}>
               <motion.div 
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: i * 0.1 }}
                 className="bg-[#12141a] border border-white/5 p-6 rounded-[24px] hover:border-[#5b5dff]/50 transition-all group"
               >
                 <div className="flex items-center gap-4 mb-4">
                   <div className="w-12 h-12 rounded-2xl bg-[#5b5dff]/10 flex items-center justify-center text-[#5b5dff]">
                     <MessageSquare size={24} />
                   </div>
                   <div>
                     <h3 className="text-lg font-bold text-white">{p.name}</h3>
                     <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">Project Channel</p>
                   </div>
                 </div>
                 <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                   <span className="text-xs font-bold text-gray-500">Join discussion</span>
                   <ArrowRight size={16} className="text-[#5b5dff] group-hover:translate-x-1 transition-transform" />
                 </div>
               </motion.div>
             </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
