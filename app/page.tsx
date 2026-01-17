"use client";
import React, { useEffect, useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import Link from "next/link";
import Navbar from "./Components/Navbar";


export default function Landingpage() {
  // mouse parallax for subtle depth
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-200, 200], [10, -10]);
  const rotateY = useTransform(x, [-200, 200], [-12, 12]);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      x.set((e.clientX - w / 2) / 20);
      y.set((e.clientY - h / 2) / 20);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);

  // starfield canvas
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const stars: { x: number; y: number; r: number; vx: number; vy: number; twinkle: number }[] = [];
    const STAR_COUNT = Math.floor((w * h) / 10000);

    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.2,
        vx: (Math.random() - 0.5) * 0.05,
        vy: (Math.random() - 0.5) * 0.05,
        twinkle: Math.random() * Math.PI * 2,
      });
    }

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    let raf: number | null = null;
    const render = () => {
      ctx.clearRect(0, 0, w, h);
      // faint gradient overlay for depth (keeps your color scheme)
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "rgba(11,7,17,0.08)");
      g.addColorStop(1, "rgba(6,4,10,0.08)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        s.twinkle += 0.02;
        if (s.x < 0) s.x = w;
        if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h;
        if (s.y > h) s.y = 0;

        const alpha = 0.5 + Math.sin(s.twinkle) * 0.5;
        ctx.beginPath();
        ctx.fillStyle = `rgba(200,200,255,${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };
    render();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // feature cards data
  const features = [
    {
      title: "AI Task Planning",
      desc: "Turn plain text into organized tasks, timelines and deliverables automatically.",
      icon: "⚡",
    },
    {
      title: "Real-Time Collaboration",
      desc: "Live sync, holographic boards and team intelligence — work together in flow.",
      icon: "💬",
    },
    {
      title: "GitHub Automation",
      desc: "Auto-detect PRs, map commits to tasks and generate insights from code activity.",
      icon: "🚀",
    },
  ];

  // small helper: subtle floating animation variants
  const float = {
    initial: { y: 0 },
    animate: {
      y: [0, -8, 0],
      transition: { 
        duration: 6, 
        repeat: Infinity, 
        repeatType: "reverse" as const,
        ease: "easeInOut" as const
      },
    },
  };

  return (
    <div className="min-h-screen bg-[#0f0f12] text-white relative overflow-hidden">
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 -z-10"
      />

      {/* Nebula layers */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(60% 40% at 10% 20%, rgba(94,24,235,0.12), transparent 10%), radial-gradient(40% 30% at 85% 80%, rgba(59,130,246,0.08), transparent 12%)",
          mixBlendMode: "screen",
          filter: "blur(70px)",
          opacity: 0.95,
        }}
      />

      {/* slow drifting haze */}
      <motion.div
        className="absolute inset-[-10%] -z-15"
        animate={{ x: ["-2%", "2%", "-2%"], y: ["-1%", "1%", "-1%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(124,58,237,0.06), transparent 12%), radial-gradient(circle at 70% 80%, rgba(59,130,246,0.05), transparent 14%)",
          mixBlendMode: "screen",
        }}
      />

      <Navbar />

      {/* Rotating neon rings */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        style={{ width: 720, height: 720 }}
      >
        <div
          className="rounded-full border"
          style={{
            width: 720,
            height: 720,
            borderWidth: 1,
            borderColor: "rgba(147,51,234,0.06)",
            boxShadow:
              "0 0 120px 30px rgba(147,51,234,0.02), inset 0 0 40px rgba(59,130,246,0.02)",
            transform: "translate3d(0,0,0)",
          }}
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: 480,
            height: 480,
            borderWidth: 2,
            borderStyle: "dashed",
            borderColor: "rgba(124,58,237,0.12)",
            boxShadow: "0 0 40px rgba(124,58,237,0.12)",
            mixBlendMode: "screen",
          }}
        />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: 320,
            height: 320,
            borderWidth: 1,
            borderColor: "rgba(59,130,246,0.09)",
            boxShadow: "0 0 70px rgba(59,130,246,0.04)",
          }}
        />
      </motion.div>

      {/* CONTENT */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        {/* HERO */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left text area */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
          >
            {/* Holographic logo cube */}
            <motion.div
              style={{ rotateX, rotateY }}
              className="w-40 h-40 md:w-56 md:h-56 mx-auto md:mx-0"
              variants={float}
              initial="initial"
              animate="animate"
            >
              <div
                className="mx-auto w-full h-full rounded-xl relative"
                style={{
                  transformStyle: "preserve-3d",
                  perspective: 1000,
                }}
              >
                {/* hologram base */}
                <div
                  className="absolute inset-0 rounded-xl"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                    border: "1px solid rgba(255,255,255,0.04)",
                    boxShadow:
                      "0 10px 40px rgba(11,7,17,0.6), 0 0 60px rgba(124,58,237,0.06)",
                    transform: "translateZ(20px) rotateX(8deg)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  <img
                    src="/logo1.png"
                    alt="TaskWise AI Logo"
                    className="w-28 h-28 md:w-36 md:h-36 opacity-95"
                    style={{
                      filter: "drop-shadow(0 8px 30px rgba(147,51,234,0.25))",
                      transform: "translateZ(30px)",
                    }}
                  />
                  {/* neon inner trail */}
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "radial-gradient(ellipse at 50% 30%, rgba(147,51,234,0.08), transparent 20%)",
                      mixBlendMode: "screen",
                      pointerEvents: "none",
                    }}
                  />
                </div>
              </div>
            </motion.div>

            <motion.h1
              className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight
                bg-clip-text text-transparent"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.1 }}
              style={{
                background:
                  "linear-gradient(90deg, #c084fc 0%, #ddd6ff 40%, #7dd3fc 100%)",
                WebkitBackgroundClip: "text",
              }}
            >
            TaskWise AI
            </motion.h1>

            <motion.p
              className="text-gray-300 max-w-xl leading-relaxed font-light"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.9 }}
            >
              TaskWise AI transforms plain language into orchestrated
              workflows, connecting code, tasks and teams with a holographic
              command center — built for teams that build the future.
            </motion.p>

            <motion.div
              className="flex gap-4 mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 rounded-2xl border border-white/10 bg-white/4 font-bold"
              >
                Learn More
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right visual area: holographic panel + features */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
          >
            {/* holographic panel */}
            <motion.div
              className="rounded-2xl p-6 md:p-8 bg-white/3 border border-white/6 backdrop-blur-lg"
              style={{ boxShadow: "0 30px 80px rgba(2,6,23,0.6)" }}
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-300">System</div>
                  <div className="text-lg font-semibold">
                    Features
                  </div>
                </div>
                <div className="text-sm text-gray-400">Realtime • AI</div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4">
                {features.map((f, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.03, translateY: -8 }}
                    className="flex items-start gap-4 rounded-xl p-4 bg-white/2 border border-white/6"
                  >
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(147,51,234,0.09), rgba(59,130,246,0.06))",
                        boxShadow: "inset 0 -6px 18px rgba(0,0,0,0.5)",
                      }}
                    >
                      {f.icon}
                    </div>
                    <div>
                      <div className="font-semibold">{f.title}</div>
                      <div className="text-sm text-gray-300">{f.desc}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            
          </motion.div>
        </div>

        {/* FOOTER CTA */}
        <div className="mt-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-3xl bg-white/3 border border-white/6">
              <div className="text-sm text-gray-300">Ready to build?</div>
              <Link href="/login">
                <button
                  className="ml-2 px-4 py-2 rounded-2xl font-semibold"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(124,58,237,0.95), rgba(59,130,246,0.95))",
                    boxShadow: "0 8px 30px rgba(124,58,237,0.16)",
                    border: "1px solid rgba(255,255,255,0.03)",
                  }}
                >
                  Get started
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* keyframes for plasma animation */}
      <style>{`
        @keyframes plasma {
          0% { transform: translateX(-10%); opacity: 0.9; }
          50% { transform: translateX(30%); opacity: 0.95; }
          100% { transform: translateX(-10%); opacity: 0.9; }
        }
      `}</style>
    </div>
  );
}
