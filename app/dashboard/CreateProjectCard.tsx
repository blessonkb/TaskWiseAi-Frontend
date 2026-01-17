"use client";
import React from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";

export default function CreateProjectCard() {
  return (
    <motion.div 
      whileHover={{ y: -4, border: "2px dashed #5b5dff33", backgroundColor: "#12141a" }}
      whileTap={{ scale: 0.99 }}
      className="bg-transparent border-2 border-dashed border-white/5 p-6 rounded-[24px] flex flex-col items-center justify-center min-h-[320px] cursor-pointer transition-all duration-300 group"
    >
      <div className="w-14 h-14 rounded-[16px] bg-[#12141a] border border-white/5 flex items-center justify-center mb-6 group-hover:bg-[#5b5dff] transition-all duration-500 shadow-xl group-hover:shadow-[#5b5dff]/20">
        <Plus size={24} className="text-gray-600 group-hover:text-white transition-colors duration-500" />
      </div>
      
      <h3 className="text-lg font-black text-white mb-2 tracking-tight">Initiate Project</h3>
      <p className="text-gray-500 text-[13px] text-center max-w-[180px] mb-8 font-bold opacity-80 leading-relaxed">
        Start a new workflow with TaskWise AI.
      </p>
      
      <button className="px-8 py-3 bg-[#1a1b24] group-hover:bg-[#5b5dff] text-white rounded-[16px] font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-500 shadow-lg group-hover:shadow-[#5b5dff]/20 border border-white/5">
        Get Started
      </button>
    </motion.div>
  );
}
