"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { WrappedAnalytics } from "@/lib/types";

export function Slide6TradingCard({ data }: { data: WrappedAnalytics }) {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const { archetype } = data;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setRotate({ x: -y * 18, y: x * 18 });
  };

  return (
    <div className="relative z-30 flex flex-col items-center gap-4 py-2">
      <div className="w-full text-left">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8A2BE2]">
          Collectible Archetype
        </p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-white">
          Your Poster Card
        </h2>
      </div>

      {/* 3D Tilt Holographic Card */}
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setRotate({ x: 0, y: 0 })}
        animate={{ rotateX: rotate.x, rotateY: rotate.y }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full rounded-3xl border-2 border-white/25 bg-gradient-to-br from-[#141414] via-[#1E102E] to-[#0B1F1A] p-6 shadow-[0_25px_70px_rgba(138,43,226,0.35)]"
      >
        {/* Holographic sheen */}
        <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-tr from-[#1ED760]/10 via-transparent to-[#FF2E93]/15" />

        <div className="relative flex items-center justify-between">
          <span
            className="rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-widest text-black"
            style={{ backgroundColor: archetype.badgeColor }}
          >
            {archetype.rarity}
          </span>
          <Crown className="h-5 w-5 text-[#1ED760]" />
        </div>

        <div className="relative mt-5">
          <div className="font-mono text-xs text-white/50">@{data.username}</div>
          <h3 className="mt-1 font-display text-3xl font-extrabold leading-tight text-white">
            {archetype.title}
          </h3>
          <p className="mt-1 font-mono text-xs text-[#00E5FF]">
            {archetype.subtitle}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-white/75">
            {archetype.description}
          </p>
        </div>

        {/* Top 3 Topics */}
        <div className="relative mt-5 flex flex-wrap gap-2">
          {data.topKeywords.map((kw) => (
            <span
              key={kw}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-white/90"
            >
              #{kw}
            </span>
          ))}
        </div>

        {/* Card Stats Footer */}
        <div className="relative mt-5 grid grid-cols-3 gap-2 border-t border-white/15 pt-4 font-mono text-xs">
          <div>
            <div className="text-[10px] text-white/50">POSTS</div>
            <div className="font-bold text-white">{data.totalPosts}</div>
          </div>
          <div>
            <div className="text-[10px] text-white/50">STREAK</div>
            <div className="font-bold text-white">{data.longestStreakDays}d</div>
          </div>
          <div>
            <div className="text-[10px] text-white/50">PEAK</div>
            <div className="font-bold text-white">{data.peakHourLabel}</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
