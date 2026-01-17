"use client";
import React from "react";
import { BarChart3 } from "lucide-react";

export default function ProjectCharts() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[#08090d]">
      <div className="w-24 h-24 bg-white/[0.03] border border-white/5 rounded-[40px] flex items-center justify-center text-slate-700 mb-6">
        <BarChart3 size={48} />
      </div>
      <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Analytics Intelligence</h2>
      <p className="text-slate-500 font-medium max-w-[300px] text-center text-sm">
        Advanced metrics and performance visualizations. Decrypting data streams.
      </p>
    </div>
  );
}
