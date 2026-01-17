"use client";
import { useState, ChangeEvent, FormEvent } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" }); 
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      
       const res = await axios.post(`/api/login`, form);
       localStorage.setItem("token", res.data.token);
       router.push("/dashboard");
      
    } catch (err: any) {
      console.error("Login Error:", err);
      setError(err.response?.data?.error || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#0e0f14] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#5b5dff] rounded-full blur-[120px] opacity-20" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#8b8dff] rounded-full blur-[120px] opacity-20" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative bg-[#16181f]/80 backdrop-blur-2xl shadow-2xl rounded-3xl px-8 py-10 w-[400px] border border-[#23252e]"
      >

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2 uppercase">
            Welcome Back
          </h1>
          <p className="text-gray-400 text-sm">
            Enter your credentials to access your account
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-[#5b5dff] transition-colors" />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email Address"
              required
              className="w-full bg-[#22232b] rounded-xl pl-12 pr-4 py-3.5 border border-[#30323c] focus:border-[#5b5dff] outline-none text-gray-200 placeholder-gray-500 transition-all"
            />
          </div>

          {/* Password with Eye Toggle */}
          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-[#5b5dff] transition-colors" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="w-full bg-[#22232b] rounded-xl pl-12 pr-12 py-3.5 border border-[#30323c] focus:border-[#5b5dff] outline-none text-gray-200 placeholder-gray-500 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex items-center justify-end">
            <Link href="/forgot-password">
              <p className="text-xs text-gray-400 cursor-pointer hover:text-[#5b5dff] transition-colors">
                Forgot password?
              </p>
            </Link>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl font-semibold text-white text-lg py-4 bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#5b5dff]/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-400">
              Don't have an account?{" "}
              <Link href="/register" className="text-[#5b5dff] hover:underline font-medium">
                Create Account
              </Link>
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
