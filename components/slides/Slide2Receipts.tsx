"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Receipt } from "lucide-react";
import { WrappedAnalytics } from "@/lib/types";
import { soundEngine } from "@/lib/sound";

export function Slide2Receipts({ data }: { data: WrappedAnalytics }) {
  const [showDetails, setShowDetails] = useState(false);
  const maxHour = Math.max(1, ...data.hourlyDistribution);

  return (
    <div className="relative z-30 flex flex-col gap-4 py-2">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#00E5FF]">
          Granular Telemetry
        </p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-white">
          Your X Receipts
        </h2>
      </div>

      {/* Thermal Receipt Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-[#F5F5F0] text-[#0A0A0A] rounded-2xl p-5 font-mono shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-dashed border-black/25 pb-3">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">
              X-WRAPPED-2026.REC
            </span>
          </div>
          <span className="text-[11px] text-black/60">@{data.username}</span>
        </div>

        {/* Reply Guy Ratio */}
        <div className="mt-4 space-y-2 border-b border-dashed border-black/25 pb-3 text-xs">
          <div className="flex justify-between font-bold">
            <span>REPLY GUY RATIO</span>
            <span>{data.replyRatio}% REPLIES</span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-black/10">
            <div
              className="bg-[#00E5FF]"
              style={{ width: `${data.replyRatio}%` }}
            />
            <div
              className="bg-[#1ED760]"
              style={{ width: `${data.originalRatio}%` }}
            />
            <div
              className="bg-[#FF2E93]"
              style={{ width: `${data.quoteRatio}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-black/65">
            <span>Replies {data.replyRatio}%</span>
            <span>Original {data.originalRatio}%</span>
            <span>Quotes {data.quoteRatio}%</span>
          </div>
        </div>

        {/* Peak Doomscroll Hour */}
        <div className="mt-3 border-b border-dashed border-black/25 pb-3">
          <div className="text-[10px] uppercase text-black/60">
            PEAK DOOMSCROLL HOUR
          </div>
          <div className="mt-0.5 text-sm font-bold">
            {data.peakHourLabel} — {data.chronotype}
          </div>

          {/* 24-hour activity heatmap bar */}
          <div className="mt-2.5 flex h-10 items-end gap-[2px]">
            {data.hourlyDistribution.map((count, hr) => {
              const heightPct = Math.max(10, Math.round((count / maxHour) * 100));
              const isPeak = hr === data.peakHour;
              return (
                <div
                  key={hr}
                  title={`${hr}:00 — ${count} posts`}
                  className={`flex-1 rounded-t-sm transition-all ${
                    isPeak ? "bg-[#FF2E93]" : "bg-black/75"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[9px] text-black/50">
            <span>12AM</span>
            <span>6AM</span>
            <span>12PM</span>
            <span>6PM</span>
            <span>11PM</span>
          </div>
        </div>

        {/* Toggleable Detail Drawer */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playClick();
            setShowDetails((v) => !v);
          }}
          className="mt-3 flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-black/80 hover:text-black"
        >
          <span>{showDetails ? "Hide" : "Show"} Streak & Busiest Day</span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-1.5 border-t border-dashed border-black/25 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-black/60">BUSIEST DAY</span>
                  <span className="font-bold">
                    {data.busiestDay.date} ({data.busiestDay.count} posts)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/60">LONGEST STREAK</span>
                  <span className="font-bold">{data.longestStreakDays} DAYS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/60">LIKES GIVEN</span>
                  <span className="font-bold">
                    {data.totalLikesGiven.toLocaleString()}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
