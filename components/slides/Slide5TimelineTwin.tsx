"use client";

import React from "react";
import { motion } from "framer-motion";
import { Globe2, Sparkles } from "lucide-react";
import { WrappedAnalytics } from "@/lib/types";

export function Slide5TimelineTwin({ data }: { data: WrappedAnalytics }) {
  const { twin, compatibility, sharedTraits } = data.timelineTwin;

  return (
    <div className="flex flex-col gap-5 py-3">
      <div>
        <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#00E5FF]">
          <Globe2 className="h-4 w-4" />
          <span>Global Match</span>
        </div>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-white">
          Your Timeline Twin is in{" "}
          <span style={{ color: twin.accentColor }}>{twin.city}</span>
        </h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-xs text-white/50">
              {twin.city}, {twin.country}
            </div>
            <div className="mt-0.5 font-display text-2xl font-bold text-white">
              {twin.archetype}
            </div>
            <div className="font-mono text-xs text-[#00E5FF]">{twin.handle}</div>
          </div>

          <div className="flex flex-col items-end">
            <span className="font-display text-3xl font-extrabold text-[#1ED760]">
              {compatibility}%
            </span>
            <span className="font-mono text-[10px] text-white/50">MATCH</span>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-white/80">
          {twin.bio}
        </p>

        <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-white/50">
            SHARED TRAITS
          </div>
          {sharedTraits.map((trait, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 font-mono text-xs text-white/90"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#1ED760]" />
              <span>{trait}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
