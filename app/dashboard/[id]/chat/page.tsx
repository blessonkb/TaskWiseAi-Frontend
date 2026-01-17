"use client";
import React, { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, 
  Smile, 
  Paperclip, 
  MoreVertical, 
  Loader2, 
  Sparkles, 
  Search,
  Phone,
  Video,
  Info,
  Users,
  Image as ImageIcon,
  FileText
} from "lucide-react";
import axios from "axios";
import { io, Socket } from "socket.io-client";

interface Message {
  _id: string;
  senderId: {
    _id: string;
    name: string;
    email: string;
  };
  content: string;
  createdAt: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

interface ProjectData {
  _id: string;
  name: string;
  description: string;
  collaborators: {
    userId: string;
    email: string;
    role: string;
    status: string;
  }[];
  ownerId: string;
}

export default function ProjectChatPage() {
  const { id: projectId } = useParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [project, setProject] = useState<ProjectData | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        
        const [messagesRes, userRes, projectRes] = await Promise.all([
          axios.get(`http://localhost:5000/chat/${projectId}`, config),
          axios.get("http://localhost:5000/profile", config),
          axios.get(`http://localhost:5000/projects/${projectId}`, config)
        ]);

        setMessages(messagesRes.data);
        setCurrentUser(userRes.data);
        setProject(projectRes.data);
      } catch (err) {
        console.error("Chat fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    
    if (projectId) fetchData();
  }, [projectId]);

  // Socket connection
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!projectId || !token) return;

    const socket = io("http://localhost:5000", {
      auth: { token }
    });
    
    socketRef.current = socket;

    socket.emit("join-project", projectId);

    socket.on("chat:message", (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      socket.disconnect();
    };
  }, [projectId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/chat/${projectId}`,
        { content: newMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewMessage("");
    } catch (err) {
      console.error("Send message error:", err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center bg-[#0c0d12]">
      <Loader2 className="w-8 h-8 text-[#5b5dff] animate-spin" />
    </div>
  );

  return (
    <div className="flex h-[100dvh] bg-[#0c0d12] overflow-hidden">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative w-full">
        
        {/* Chat Header */}
        <div className="h-20 shrink-0 px-6 border-b border-white/5 flex items-center justify-between bg-[#0c0d12]/80 backdrop-blur-xl z-10 w-full">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5b5dff] to-[#4a4bff] flex items-center justify-center text-white font-black text-lg shadow-lg shadow-[#5b5dff]/20">
              {project?.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-white font-bold text-lg leading-tight flex items-center gap-2">
                {project?.name}
                <span className="bg-white/10 text-[10px] px-2 py-0.5 rounded-full text-gray-300">Group</span>
              </h2>
              <p className="text-gray-500 text-xs font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                {project?.collaborators.length! + 1} members active
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex -space-x-2 mr-4">
              {project?.collaborators.slice(0, 3).map((collab, i) => (
                 <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0c0d12] bg-[#1a1b24] flex items-center justify-center text-[10px] text-gray-400 font-bold">
                    {collab.email.charAt(0).toUpperCase()}
                 </div>
              ))}
              {(project?.collaborators.length || 0) > 3 && (
                <div className="w-8 h-8 rounded-full border-2 border-[#0c0d12] bg-[#2a2b36] flex items-center justify-center text-[10px] text-gray-400 font-bold">
                  +{project!.collaborators.length - 3}
                </div>
              )}
            </div>
            <button className="p-2 text-gray-500 hover:text-white transition-colors bg-white/5 rounded-xl">
              <Phone size={20} />
            </button>
            <button className="p-2 text-gray-500 hover:text-white transition-colors bg-white/5 rounded-xl">
              <Video size={20} />
            </button>
            <button 
              onClick={() => setShowSidebar(!showSidebar)}
              className={`p-2 transition-colors rounded-xl ${showSidebar ? "bg-[#5b5dff] text-white" : "bg-white/5 text-gray-500 hover:text-white"}`}
            >
              <Info size={20} />
            </button>
          </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-gradient-to-b from-[#0c0d12] to-[#0f1016]">
          {messages.map((msg, index) => {
            const isOwn = msg.senderId._id === currentUser?._id;
            const isSequential = index > 0 && messages[index - 1].senderId._id === msg.senderId._id;
            
            return (
              <motion.div
                key={msg._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 group ${isOwn ? "flex-row-reverse" : "flex-row"} ${isSequential ? "mt-1" : "mt-4"}`}
              >
                {!isOwn && !isSequential ? (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-[10px] font-black text-white shrink-0 mt-1 shadow-lg">
                    {msg.senderId.name?.charAt(0) || "?"}
                  </div>
                ) : (
                  !isOwn && <div className="w-8 shrink-0" />
                )}

                <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"} max-w-[65%]`}>
                  {!isOwn && !isSequential && (
                    <span className="text-[11px] font-bold text-gray-500 ml-1 mb-1">
                      {msg.senderId.name}
                    </span>
                  )}
                  
                  <div 
                    className={`px-5 py-3 text-sm font-medium leading-relaxed shadow-md transition-all ${
                      isOwn 
                        ? "bg-[#5b5dff] text-white rounded-[20px] rounded-br-[4px]" 
                        : "bg-[#1e2029] text-gray-200 border border-white/5 rounded-[20px] rounded-bl-[4px]"
                    } break-words whitespace-pre-wrap`}
                  >
                    {msg.content}
                  </div>
                  
                  <span className={`text-[10px] font-bold text-gray-600 mt-1 opacity-0 group-hover:opacity-100 transition-opacity px-2`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-[#0c0d12]">
          <div className="relative bg-[#1a1b24] border border-white/5 rounded-[24px] p-2 pr-20 flex items-end shadow-2xl focus-within:border-[#5b5dff]/50 transition-colors">
            <div className="flex items-center gap-1 p-2">
               <button className="p-2 text-gray-500 hover:text-white transition-colors hover:bg-white/5 rounded-full">
                 <MoreVertical size={18} />
               </button>
               <button className="p-2 text-gray-500 hover:text-white transition-colors hover:bg-white/5 rounded-full">
                 <ImageIcon size={18} />
               </button>
               <button className="p-2 text-gray-500 hover:text-white transition-colors hover:bg-white/5 rounded-full">
                 <Paperclip size={18} />
               </button>
            </div>

            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Message group..."
              className="flex-1 bg-transparent border-none outline-none text-white text-sm font-medium py-4 px-2 max-h-32 resize-none placeholder:text-gray-600 custom-scrollbar"
              rows={1}
              style={{ minHeight: '52px' }}
            />
            
            <div className="absolute right-2 bottom-2 flex items-center gap-2">
               <button className="p-3 text-gray-500 hover:text-yellow-400 transition-colors hover:bg-white/5 rounded-full">
                 <Smile size={20} />
               </button>
               <button 
                onClick={() => handleSend()}
                disabled={!newMessage.trim()}
                className="p-3 bg-[#5b5dff] text-white rounded-xl hover:bg-[#4a4bff] transition-all disabled:opacity-50 disabled:scale-95 shadow-lg shadow-[#5b5dff]/20 hover:shadow-[#5b5dff]/40"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar (Members & Info) - Floating Card Style */}
      <AnimatePresence>
        {showSidebar && project && (
          <motion.div 
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-4 md:right-6 top-24 bottom-6 w-[calc(100vw-2rem)] md:w-80 z-40 bg-[#12141a]/95 backdrop-blur-2xl border border-white/10 rounded-[32px] flex flex-col overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
          >
            <div className="p-6 flex flex-col items-center border-b border-white/5 bg-[#0c0d12]">
              <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-[#5b5dff] to-[#4a4bff] flex items-center justify-center text-white font-black text-3xl shadow-2xl mb-4 rotate-3 transform hover:rotate-0 transition-all duration-500 ring-4 ring-[#1a1b24]">
                {project.name.charAt(0)}
              </div>
              <h3 className="text-lg font-black text-white text-center leading-tight mb-1">{project.name}</h3>
              <p className="text-xs text-gray-500 font-bold text-center tracking-wide">{project.collaborators.length + 1} Members</p>
            </div>

            <div className="flex p-2 gap-2 border-b border-white/5 bg-[#0c0d12]">
               {["Members", "Media", "Files"].map((tab) => (
                 <button key={tab} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${tab === "Members" ? "bg-[#5b5dff]/10 text-[#5b5dff]" : "text-gray-500 hover:text-white"}`}>
                   {tab}
                 </button>
               ))}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
               <div className="mb-6">
                 <h4 className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-3 flex items-center gap-2 px-2">
                   Online - {project.collaborators.length + 1}
                 </h4>
                 <div className="space-y-1">
                   <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 group cursor-pointer transition-colors">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-lg bg-[#5b5dff]/10 flex items-center justify-center text-[#5b5dff] font-bold text-xs ring-1 ring-[#5b5dff]/30">
                           {currentUser?.name?.charAt(0) || "U"}
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-[#0e0f15] rounded-full"></div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white group-hover:text-[#5b5dff] transition-colors">{currentUser?.name}</p>
                        <p className="text-[10px] text-gray-500 font-medium">It's you</p>
                      </div>
                   </div>

                   {project.collaborators.map((collab, i) => (
                     collab.userId !== currentUser?._id && (
                       <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 group cursor-pointer transition-colors">
                          <div className="relative">
                            <div className="w-8 h-8 rounded-lg bg-[#1a1b24] flex items-center justify-center text-gray-400 font-bold text-xs">
                               {collab.email.charAt(0).toUpperCase()}
                            </div>
                            <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-2 border-[#0e0f15] rounded-full ${i % 2 === 0 ? "bg-gray-500" : "bg-green-500"}`}></div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors truncate">{collab.email.split('@')[0]}</p>
                            <p className="text-[10px] text-gray-600 font-medium truncate">{i % 2 === 0 ? "Offline" : "Online"}</p>
                          </div>
                          {collab.role === "owner" && (
                             <span className="text-[9px] text-[#5b5dff] font-black">OWNER</span>
                          )}
                       </div>
                     )
                   ))}
                 </div>
               </div>

               <div className="mt-8 border-t border-white/5 pt-6">
                 <h4 className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-3 flex items-center gap-2 px-2">
                   Shared Media
                 </h4>
                 <div className="grid grid-cols-3 gap-2 px-2">
                    {[1,2,3].map((n) => (
                      <div key={n} className="aspect-square rounded-lg bg-[#1a1b24] border border-white/5 hover:border-[#5b5dff]/30 transition-colors"></div>
                    ))}
                 </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #23252e; border-radius: 10px; }
      `}</style>
    </div>
  );
}
