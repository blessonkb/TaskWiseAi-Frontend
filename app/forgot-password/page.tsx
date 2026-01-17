"use client";
import { useState, ChangeEvent, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ShieldCheck, Lock, Eye, EyeOff, ArrowLeft, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

export default function ForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password, 4: Success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [form, setForm] = useState({
    email: "",
    otp: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleRequestOTP = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post("http://localhost:5000/forgot-password/forgot-password", { email: form.email });
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post("http://localhost:5000/forgot-password/verify", { 
        email: form.email, 
        otp: form.otp 
      });
      if (res.data.message === "OTP verified successfully") {
        setStep(3);
      } else {
        setError(res.data.message || "Invalid OTP");
      }
    } catch (err: any) {
      setError("Verification failed. Please check your OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await axios.post("http://localhost:5000/forgot-password/reset-password", { 
        email: form.email, 
        password: form.password 
      });
      setStep(4);
    } catch (err: any) {
      setError("Reset failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#0e0f14] relative overflow-hidden p-4 font-sans">
      {/* Background Ambience */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#5b5dff] rounded-full blur-[120px] opacity-10" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#8b8dff] rounded-full blur-[120px] opacity-10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-[#16181f]/80 backdrop-blur-2xl shadow-2xl rounded-[32px] w-full max-w-[440px] border border-[#23252e] overflow-hidden"
      >
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-white/5 flex">
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`flex-1 h-full transition-all duration-500 ${step >= i ? "bg-[#5b5dff]" : "bg-transparent"}`}
            />
          ))}
        </div>

        <div className="px-10 py-12">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="text-center mb-10">
                  <div className="w-16 h-16 bg-[#5b5dff]/10 rounded-2xl flex items-center justify-center text-[#5b5dff] mx-auto mb-6 border border-[#5b5dff]/20">
                    <Mail size={32} />
                  </div>
                  <h1 className="text-3xl font-black text-white mb-3 tracking-tight">Forgot Password?</h1>
                  <p className="text-gray-500 text-sm font-bold leading-relaxed px-4">
                    Enter your email address and we'll send you an OTP to reset your password.
                  </p>
                </div>

                {error && (
                  <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-black flex items-center gap-3">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleRequestOTP} className="space-y-6">
                  <div className="relative group">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-[#5b5dff] transition-colors" />
                    <input
                      required
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      className="w-full bg-[#1c1e26] border border-white/5 rounded-2xl pl-14 pr-6 py-4.5 outline-none focus:border-[#5b5dff]/50 transition-all text-white font-bold"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4.5 rounded-2xl bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#5b5dff]/20 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {loading ? "Sending..." : "Send OTP"}
                    <Send size={16} />
                  </button>
                </form>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="text-center mb-10">
                  <div className="w-16 h-16 bg-[#5b5dff]/10 rounded-2xl flex items-center justify-center text-[#5b5dff] mx-auto mb-6 border border-[#5b5dff]/20">
                    <ShieldCheck size={32} />
                  </div>
                  <h1 className="text-3xl font-black text-white mb-3 tracking-tight">Verify Identity</h1>
                  <p className="text-gray-500 text-sm font-bold leading-relaxed">
                    Enter the 6-digit code we sent to <br/>
                    <span className="text-white">{form.email}</span>
                  </p>
                </div>

                {error && (
                  <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-black flex items-center gap-3">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  <div className="relative group">
                    <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-[#5b5dff] transition-colors" />
                    <input
                      required
                      type="text"
                      name="otp"
                      maxLength={6}
                      value={form.otp}
                      onChange={handleChange}
                      placeholder="6-Digit OTP"
                      className="w-full bg-[#1c1e26] border border-white/5 rounded-2xl pl-14 pr-6 py-4.5 outline-none focus:border-[#5b5dff]/50 tracking-[0.5em] text-white font-black text-center text-xl"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4.5 rounded-2xl bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#5b5dff]/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {loading ? "Verifying..." : "Verify OTP"}
                  </button>

                  <button 
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-full text-center text-gray-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest"
                  >
                    Change Email
                  </button>
                </form>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="text-center mb-10">
                  <div className="w-16 h-16 bg-[#5b5dff]/10 rounded-2xl flex items-center justify-center text-[#5b5dff] mx-auto mb-6 border border-[#5b5dff]/20">
                    <Lock size={32} />
                  </div>
                  <h1 className="text-3xl font-black text-white mb-3 tracking-tight">Set New Password</h1>
                  <p className="text-gray-500 text-sm font-bold leading-relaxed px-4">
                    Choose a strong password for your account.
                  </p>
                </div>

                {error && (
                  <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-black flex items-center gap-3">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleResetPassword} className="space-y-5">
                  <div className="relative group">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-[#5b5dff] transition-colors" />
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="New Password"
                      className="w-full bg-[#1c1e26] border border-white/5 rounded-2xl pl-14 pr-14 py-4.5 outline-none focus:border-[#5b5dff]/50 transition-all text-white font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white transition"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>

                  <div className="relative group">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-[#5b5dff] transition-colors" />
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm Password"
                      className="w-full bg-[#1c1e26] border border-white/5 rounded-2xl pl-14 pr-14 py-4.5 outline-none focus:border-[#5b5dff]/50 transition-all text-white font-bold"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4.5 rounded-2xl bg-gradient-to-r from-[#5b5dff] to-[#8b8dff] text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#5b5dff]/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {loading ? "Updating..." : "Reset Password"}
                  </button>
                </form>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6"
              >
                <div className="w-20 h-20 bg-green-500/10 rounded-[32px] flex items-center justify-center text-green-500 mx-auto mb-8 border border-green-500/20 shadow-lg shadow-green-500/10">
                  <CheckCircle2 size={40} strokeWidth={1.5} />
                </div>
                <h1 className="text-3xl font-black text-white mb-3 tracking-tight">All Set!</h1>
                <p className="text-gray-500 text-sm font-bold mb-10 px-4 leading-relaxed">
                  Your password has been reset successfully. You can now sign in with your new credentials.
                </p>
                <Link
                  href="/login"
                  className="block w-full py-4.5 rounded-2xl bg-[#5b5dff] text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#5b5dff]/20 hover:bg-[#4a4bff] transition-all"
                >
                  Return to Login
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {step < 4 && (
            <div className="mt-10 pt-8 border-t border-white/5 text-center">
              <Link href="/login" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
                <ArrowLeft size={14} />
                Back to Login
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
