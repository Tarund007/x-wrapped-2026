"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { WrappedAnalytics } from "@/lib/types";
import { soundEngine } from "@/lib/sound";

const BRACKETS = [
  { label: "16 – 21", sub: "Gen-Z Native" },
  { label: "22 – 27", sub: "Millennial-Z" },
  { label: "28 – 34", sub: "Timeline Vet" },
  { label: "35+", sub: "Elder Poster" },
];

export function Slide4GuessAge({
  data,
  onInteract,
}: {
  data: WrappedAnalytics;
  onInteract: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (e: React.MouseEvent, label: string) => {
    e.stopPropagation();
    onInteract();
    soundEngine.playReveal();
    setSelected(label);
  };

  return (
    <div className="relative z-30 flex flex-col gap-5 py-2">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#1ED760]">
          Listening Age 2.0 • X Edition
        </p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-white">
          Guess Your X Age
        </h2>
        <p className="mt-1 text-xs text-white/60">
          Based on your slang density, emoji rate, and posting hours.
        </p>
      </div>

      {!selected ? (
        <div className="grid grid-cols-2 gap-3">
          {BRACKETS.map((b) => (
            <motion.button
              key={b.label}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={(e) => handleSelect(e, b.label)}
              className="flex flex-col items-start rounded-2xl border border-white/15 bg-white/[0.05] p-4 text-left backdrop-blur-md transition-colors hover:border-[#1ED760] hover:bg-[#1ED760]/10"
            >
              <span className="font-display text-2xl font-extrabold text-white">
                {b.label}
              </span>
              <span className="mt-1 font-mono text-[11px] text-white/60">
                {b.sub}
              </span>
            </motion.button>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-[#1ED760]/40 bg-gradient-to-br from-[#1ED760]/15 to-[#FF2E93]/10 p-6 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-[#1ED760]">
              Calculated Poster Age
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#1ED760]" />
          </div>

          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-6xl font-extrabold text-white">
              {data.calculatedPosterAge}
            </span>
            <span className="font-mono text-sm text-[#FF2E93]">
              {data.posterAgeBreakdown.verdict}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 font-mono text-xs">
            <div>
              <div className="text-white/50 text-[10px]">SLANG</div>
              <div className="font-bold text-white">
                {data.posterAgeBreakdown.slangScore}%
              </div>
            </div>
            <div>
              <div className="text-white/50 text-[10px]">EMOJI/POST</div>
              <div className="font-bold text-white">
                {data.posterAgeBreakdown.emojiDensity}
              </div>
            </div>
            <div>
              <div className="text-white/50 text-[10px]">NIGHT OWL</div>
              <div className="font-bold text-white">
                {data.posterAgeBreakdown.nightOwlFactor}%
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5 font-mono text-[11px] text-white/60">
            <Sparkles className="h-3.5 w-3.5 text-[#1ED760]" />
            <span>You guessed: {selected}</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
