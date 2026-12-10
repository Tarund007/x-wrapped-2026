"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Heart, MessageSquare } from "lucide-react";
import { WrappedAnalytics } from "@/lib/types";

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 900;
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress >= 1) clearInterval(timer);
    }, 20);
    return () => clearInterval(timer);
  }, [value]);

  return <span>{display.toLocaleString()}</span>;
}

export function Slide1Intro({ data }: { data: WrappedAnalytics }) {
  return (
    <div className="flex flex-col justify-between gap-6 py-4">
      <div>
        <motion.p
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="font-mono text-xs uppercase tracking-[0.2em] text-[#1ED760]"
        >
          {data.yearLabel} • Timeline Terrain
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-2 font-display text-4xl font-extrabold leading-[1.05] text-white"
        >
          You left a mark on the feed.
        </motion.h2>
      </div>

      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 font-mono text-xs text-white/60">
            <MessageSquare className="h-4 w-4 text-[#1ED760]" />
            <span>TOTAL {data.yearLabel.toUpperCase()} POSTS</span>
          </div>
          <div className="mt-1 font-display text-5xl font-extrabold text-[#1ED760]">
            <AnimatedNumber value={data.totalPosts} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 font-mono text-xs text-white/60">
            <BookOpen className="h-4 w-4 text-[#00E5FF]" />
            <span>WORDS WRITTEN</span>
          </div>
          <div className="mt-1 font-display text-4xl font-extrabold text-white">
            <AnimatedNumber value={data.totalWords} />
          </div>
          <p className="mt-1.5 font-mono text-xs text-[#00E5FF]">
            ≈ {data.novelComparison.ratio} of{" "}
            <span className="italic">{data.novelComparison.title}</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 font-mono text-xs text-white/60">
            <Heart className="h-4 w-4 text-[#FF2E93]" />
            <span>LIKES EARNED</span>
          </div>
          <div className="mt-1 font-display text-4xl font-extrabold text-[#FF2E93]">
            <AnimatedNumber value={data.totalLikesEarned} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
