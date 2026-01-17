"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  User, 
  Mail, 
  Github, 
  Lock, 
  LogOut, 
  Camera,
  CheckCircle2,
  AlertCircle,
  Key
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("personal");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    githubUsername: "",
    githubToken: "",
  });

  const [securityData, setSecurityData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setFormData({
        fullName: res.data.fullName || "",
        githubUsername: res.data.github?.username || "",
        githubToken: res.data.github?.token || "",
      });
    } catch (err) {
      console.error(err);
      setError("Failed to load profile. Please login again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const token = localStorage.getItem("token");
      await axios.put("http://localhost:5000/profile/update", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("Profile updated successfully!");
      fetchProfile();
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (securityData.newPassword !== securityData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const token = localStorage.getItem("token");
      await axios.put("http://localhost:5000/profile/update-password", {
        currentPassword: securityData.currentPassword,
        newPassword: securityData.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("Password changed successfully!");
      setSecurityData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Password update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#0e0f14]">
      <div className="w-12 h-12 border-4 border-[#5b5dff] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0e0f14] text-gray-200 p-4 md:p-6 flex items-center justify-center relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#5b5dff] rounded-full blur-[150px] opacity-10 pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#8b8dff] rounded-full blur-[150px] opacity-10 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-[#16181f]/90 backdrop-blur-3xl w-full max-w-5xl rounded-[32px] border border-[#23252e] shadow-2xl flex flex-col md:flex-row overflow-hidden min-h-[600px]"
      >
        {/* Sidebar */}
        <div className="w-full md:w-[280px] bg-[#1a1c24]/50 border-r border-[#23252e] flex flex-col p-6">
          {/* User Info Card */}
          <div className="bg-[#22252e] rounded-2xl p-5 mb-6 text-center border border-[#30323c]">
            <div className="relative inline-block mb-3">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#5b5dff] to-[#8b8dff] flex items-center justify-center text-2xl font-bold text-white border-4 border-[#16181f]">
                {user?.fullName?.charAt(0) || "U"}
              </div>
              <button className="absolute bottom-0 right-0 w-7 h-7 bg-[#5b5dff] rounded-full flex items-center justify-center border-2 border-[#16181f] text-white hover:bg-[#4a4cbd] transition">
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <h2 className="text-lg font-bold text-white truncate">{user?.fullName || "User Name"}</h2>
            <p className="text-xs text-gray-400 mt-0.5 truncate">{user?.email}</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1.5">
            <NavItem 
              icon={<User className="w-4.5 h-4.5" />} 
              label="Personal Information" 
              active={activeTab === "personal"} 
              onClick={() => setActiveTab("personal")}
            />
            <NavItem 
              icon={<Lock className="w-4.5 h-4.5" />} 
              label="Login & Password" 
              active={activeTab === "security"} 
              onClick={() => setActiveTab("security")}
            />
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3.5 px-5 py-3.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all font-medium mt-auto"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span className="text-sm">Log Out</span>
            </button>
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-6 md:p-10 overflow-y-auto max-h-[85vh]">
          <AnimatePresence mode="wait">
            {activeTab === "personal" ? (
              <motion.div
                key="personal"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-2xl font-bold text-white mb-1">Personal Information</h1>
                  <p className="text-sm text-gray-400">Update your account details and integration settings.</p>
                </div>

                {message && (
                  <div className="p-3.5 rounded-xl bg-green-500/10 border border-green-500/50 text-green-400 flex items-center gap-3 text-sm">
                    <CheckCircle2 className="w-4.5 h-4.5" />
                    {message}
                  </div>
                )}

                {error && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/50 text-red-400 flex items-center gap-3 text-sm">
                    <AlertCircle className="w-4.5 h-4.5" />
                    {error}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField 
                      label="Full Name" 
                      name="fullName" 
                      value={formData.fullName} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, fullName: e.target.value})} 
                      icon={<User className="w-4 h-4" />}
                    />
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-500 ml-1">Email Address</label>
                      <div className="relative bg-[#22232b]/50 rounded-xl px-4 py-3 border border-[#30323c] flex items-center gap-3 opacity-60">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-300">{user?.email}</span>
                        <div className="ml-auto flex items-center gap-1 text-[10px] font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full border border-green-400/20">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Verified
                        </div>
                      </div>
                    </div>
                    
                    <InputField 
                      label="GitHub Username" 
                      name="githubUsername" 
                      value={formData.githubUsername} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, githubUsername: e.target.value})} 
                      icon={<Github className="w-4 h-4" />}
                    />
                    <InputField 
                      label="GitHub API Token" 
                      name="githubToken" 
                      type="password"
                      value={formData.githubToken} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, githubToken: e.target.value})} 
                      icon={<Key className="w-4 h-4" />}
                    />
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 pt-4">
                    <button 
                      type="button" 
                      onClick={() => fetchProfile()}
                      className="flex-1 py-3.5 rounded-xl border border-[#30323c] text-white text-sm font-semibold hover:bg-[#22232b] transition active:scale-[0.98]"
                    >
                      Discard Changes
                    </button>
                    <button 
                      type="submit" 
                      disabled={saving}
                      className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white text-sm font-semibold shadow-lg shadow-[#5b5dff]/20 hover:opacity-90 transition active:scale-[0.98] disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-2xl font-bold text-white mb-1">Login & Password</h1>
                  <p className="text-sm text-gray-400">Update your security settings and password.</p>
                </div>

                {message && (
                  <div className="p-3.5 rounded-xl bg-green-500/10 border border-green-500/50 text-green-400 flex items-center gap-3 text-sm">
                    <CheckCircle2 className="w-4.5 h-4.5" />
                    {message}
                  </div>
                )}

                {error && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/50 text-red-400 flex items-center gap-3 text-sm">
                    <AlertCircle className="w-4.5 h-4.5" />
                    {error}
                  </div>
                )}

                <form onSubmit={handleUpdatePassword} className="space-y-5 max-w-lg">
                  <InputField 
                    label="Current Password" 
                    type="password"
                    name="currentPassword" 
                    value={securityData.currentPassword} 
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSecurityData({...securityData, currentPassword: e.target.value})} 
                    icon={<Lock className="w-4 h-4" />}
                  />
                  <InputField 
                    label="New Password" 
                    type="password"
                    name="newPassword" 
                    value={securityData.newPassword} 
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSecurityData({...securityData, newPassword: e.target.value})} 
                    icon={<Key className="w-4 h-4" />}
                  />
                  <InputField 
                    label="Confirm New Password" 
                    type="password"
                    name="confirmPassword" 
                    value={securityData.confirmPassword} 
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSecurityData({...securityData, confirmPassword: e.target.value})} 
                    icon={<Key className="w-4 h-4" />}
                  />

                  <div className="pt-4">
                    <button 
                      type="submit" 
                      disabled={saving}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white text-sm font-semibold shadow-lg shadow-[#5b5dff]/20 hover:opacity-90 transition active:scale-[0.98] disabled:opacity-50"
                    >
                      {saving ? "Updating Password..." : "Update Password"}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-5 py-3.5 rounded-xl transition-all duration-300 font-medium text-sm ${
        active 
          ? "bg-[#5b5dff] text-white shadow-lg shadow-[#5b5dff]/20" 
          : "text-gray-400 hover:text-white hover:bg-[#22232b]"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function InputField({ label, name, value, onChange, type = "text", icon }: any) {
  return (
    <div className="space-y-1.5 group">
      <label className="text-xs font-semibold text-gray-500 ml-1 group-focus-within:text-[#5b5dff] transition-colors">{label}</label>
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#5b5dff] transition-colors">
          {icon}
        </div>
        <input 
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          className="w-full bg-[#22232b] rounded-xl pl-11 pr-4 py-3 border border-[#30323c] focus:border-[#5b5dff] outline-none text-white text-sm placeholder-gray-600 transition-all focus:ring-4 focus:ring-[#5b5dff]/10"
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      </div>
    </div>
  );
}
