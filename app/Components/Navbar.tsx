"use client";
import React, { useState } from "react";
import Link from "next/link";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="w-full backdrop-blur text-grey fixed top-0 left-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="text-2xl font-semibold tracking-wide">
          TaskWise <span className="text-indigo-400">AI</span>
        </div>

        <div className="flex items-center gap-4">
          {typeof window !== "undefined" && localStorage.getItem("token") ? (
            <Link href="/dashboard">
              <button className="px-6 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500 hover:text-white transition rounded-xl text-sm font-bold">
                Dashboard
              </button>
            </Link>
          ) : (
            <Link href="/login">
              <button className="px-10 py-2 bg-indigo-500 hover:bg-indigo-600 transition rounded-md text-sm font-medium">
                Get Started
              </button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
