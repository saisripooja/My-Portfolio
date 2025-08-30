"use client";

import React from "react";
import { WavyBackground } from "../ui/wavy-background";

export default function HeroTitle() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0000007e] via-[#1d2a34b8] to-[#274d63] overflow-hidden">
      {/* Waves behind everything */}
      <WavyBackground className="absolute inset-0 -z-10" />

      {/* Card on top */}
      <div className="bg-[#01071bff]/80 backdrop-blur-xl text-white rounded-2xl shadow-2xl px-10 py-8 flex flex-col sm:flex-row items-center gap-8">
        
        {/* Name + Title */}
        <div className="flex flex-col items-center sm:items-start">
          <h1 className="text-3xl font-bold tracking-tight text-white">Sai Sri Pooja</h1>
          <p className="text-[#66d9ef] text-lg">Take a look</p>
        </div>

        {/* Divider */}
        <div className="h-20 w-px bg-gray-600 hidden sm:block"></div>

        {/* Social Links */}
        <div className="flex flex-wrap gap-4 justify-center">
          <a href="#" className="px-5 py-2 rounded-full border border-[#66d9ef] text-[#66d9ef] hover:bg-[#66d9ef] hover:text-[#1e3a5f] transition-all">Instagram</a>
          <a href="#" className="px-5 py-2 rounded-full border border-[#66d9ef] text-[#66d9ef] hover:bg-[#66d9ef] hover:text-[#1e3a5f] transition-all">Facebook</a>
          <a href="#" className="px-5 py-2 rounded-full border border-[#66d9ef] text-[#66d9ef] hover:bg-[#66d9ef] hover:text-[#1e3a5f] transition-all">Pinterest</a>
          <a href="#" className="px-5 py-2 rounded-full border border-[#66d9ef] text-[#66d9ef] hover:bg-[#66d9ef] hover:text-[#1e3a5f] transition-all">TikTok</a>
          <a href="#" className="px-5 py-2 rounded-full border border-[#66d9ef] text-[#66d9ef] hover:bg-[#66d9ef] hover:text-[#1e3a5f] transition-all">Twitter</a>
          <a href="mailto:example@email.com" className="px-5 py-2 rounded-full border border-[#66d9ef] text-[#66d9ef] hover:bg-[#66d9ef] hover:text-[#1e3a5f] transition-all">Email</a>
        </div>
      </div>
    </section>
  );
}
