"use client";
import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import ProjectCard from "./ProjectCard";
import CreateProjectCard from "./CreateProjectCard";
import CreateProjectForm from "./CreateProjectForm";
import InvitationsPanel from "./InvitationsPanel";
import NotificationCenter from "@/components/NotificationCenter";

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem("token");
    
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [projectsRes, userRes] = await Promise.all([
        axios.get("http://localhost:5000/projects", config),
        axios.get("http://localhost:5000/profile", config)
      ]);

      setProjects(projectsRes.data);
      setUser(userRes.data);
    } catch (err: any) {
      console.error("Dashboard data fetch error:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#08090d]">
        <div className="w-12 h-12 border-4 border-[#5b5dff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#08090d] text-gray-200 overflow-hidden font-sans">
      <Sidebar user={user} onCreateProject={() => setShowCreateForm(true)} />
      
      <main className="flex-1 p-6 md:p-8 pt-20 md:pt-8 overflow-y-auto h-screen custom-scrollbar relative">
        {/* Background Ambience */}
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#5b5dff] rounded-full blur-[150px] opacity-[0.03] pointer-events-none" />
        
        <header className="mb-10 relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-0">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-8 h-1 bg-[#5b5dff] rounded-full"></span>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#5b5dff]">Main Dashboard</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">Active Projects</h1>
            <p className="text-gray-500 text-sm font-bold mt-1">Manage your creative workspace and project flow.</p>
          </div>
          <div className="self-end md:self-auto">
            <NotificationCenter />
          </div>
        </header>

        {/* Invitations Panel */}
        <InvitationsPanel />

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6 relative z-10">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} onRefresh={fetchData} />
          ))}
          <div onClick={() => setShowCreateForm(true)}>
            <CreateProjectCard />
          </div>
        </section>

        <AnimatePresence>
          {showCreateForm && (
            <CreateProjectForm 
              onClose={() => setShowCreateForm(false)} 
              onSuccess={() => {
                setShowCreateForm(false);
                fetchData();
              }} 
            />
          )}
        </AnimatePresence>
      </main>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #23252e;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #30323c;
        }
      `}</style>
    </div>
  );
}
