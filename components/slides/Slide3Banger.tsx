"use client";

import React from "react";
import { motion } from "framer-motion";
import { Flame, Heart, Repeat2, Calendar } from "lucide-react";
import { WrappedAnalytics } from "@/lib/types";

export function Slide3Banger({ data }: { data: WrappedAnalytics }) {
  const tweet = data.bangerTweet;
  const formattedDate = tweet.createdAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-5 py-4">
      <div>
        <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#FF2E93]">
          <Flame className="h-4 w-4" />
          <span>Peak Engagement</span>
        </div>
        <h2 className="mt-1 font-display text-4xl font-extrabold text-white">
          Your Banger of {data.yearLabel}
        </h2>
      </div>

      {/* Glassmorphic Tweet Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/[0.07] p-6 backdrop-blur-2xl shadow-[0_20px_60px_rgba(255,46,147,0.2)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FF2E93] to-[#8A2BE2] font-display text-sm font-bold text-white">
              {data.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="font-semibold text-white">@{data.username}</div>
              <div className="flex items-center gap-1 font-mono text-[11px] text-white/50">
                <Calendar className="h-3 w-3" />
                {formattedDate}
              </div>
            </div>
          </div>
          <span className="rounded-full bg-[#FF2E93]/20 px-2.5 py-1 font-mono text-[10px] font-bold text-[#FF2E93]">
            #1 POST
          </span>
        </div>

        <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-white/95">
          {tweet.text}
        </p>

        <div className="mt-6 flex items-center gap-6 border-t border-white/10 pt-4 font-mono text-sm">
          <div className="flex items-center gap-2 text-[#FF2E93]">
            <Heart className="h-4 w-4 fill-[#FF2E93]" />
            <span className="font-bold">
              {tweet.favoriteCount.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#1ED760]">
            <Repeat2 className="h-4 w-4" />
            <span className="font-bold">
              {tweet.retweetCount.toLocaleString()}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
