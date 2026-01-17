"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import ProjectSidebar from "./ProjectSidebar";
import Sidebar from "../Sidebar";

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        
        const [projRes, userRes] = await Promise.all([
          axios.get(`http://localhost:5000/projects/${id}`, config),
          axios.get(`http://localhost:5000/profile`, config)
        ]);

        setProject(projRes.data);
        setUser(userRes.data);
      } catch (err) {
        console.error("Layout Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[#08090d] flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-[#5b5dff]/10 border-t-[#5b5dff] rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08090d] text-slate-200 flex font-sans selection:bg-[#5b5dff]/30">
      <ProjectSidebar projectId={id as string} projectName={project?.name || "Project"} />
      
      <main className="flex-1 relative overflow-hidden flex flex-col min-h-0">
        {/* Decorative Background */}
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#5b5dff] rounded-full blur-[180px] opacity-[0.03] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-indigo-500 rounded-full blur-[150px] opacity-[0.02] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
