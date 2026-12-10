"use client";

import { motion } from "framer-motion";

const SLIDE_PALETTES = [
  { primary: "#1ED760", secondary: "#00E5FF" }, // Slide 1: Lime -> Cyan
  { primary: "#00E5FF", secondary: "#8A2BE2" }, // Slide 2: Cyan -> Violet
  { primary: "#FF2E93", secondary: "#8A2BE2" }, // Slide 3: Magenta -> Violet
  { primary: "#1ED760", secondary: "#FF2E93" }, // Slide 4: Lime -> Magenta
  { primary: "#00E5FF", secondary: "#1ED760" }, // Slide 5: Cyan -> Lime
  { primary: "#8A2BE2", secondary: "#FF2E93" }, // Slide 6: Violet -> Magenta
  { primary: "#1ED760", secondary: "#00E5FF" }, // Slide 7: Lime -> Cyan
];

interface TopographicBgProps {
  slideIndex?: number;
  className?: string;
}

export function TopographicBg({ slideIndex = 0, className = "" }: TopographicBgProps) {
  const palette = SLIDE_PALETTES[slideIndex % SLIDE_PALETTES.length];

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {/* Ambient radial glow */}
      <motion.div
        className="absolute -inset-24 opacity-25 blur-3xl"
        animate={{
          background: `radial-gradient(circle at 30% 20%, ${palette.primary}55 0%, transparent 55%), radial-gradient(circle at 75% 80%, ${palette.secondary}55 0%, transparent 55%)`,
        }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
      />

      {/* Animated SVG Topographic Contours */}
      <svg
        viewBox="0 0 400 720"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-35"
      >
        <defs>
          <linearGradient id={`topo-grad-${slideIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.secondary} />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3, 4, 5, 6].map((ring) => {
          const offset = ring * 26;
          return (
            <motion.path
              key={ring}
              d={`M ${-60 + offset * 0.4} ${120 + offset} 
                  C ${80 + offset} ${40 + offset * 0.5}, ${220 - offset} ${220 + offset}, ${460 - offset * 0.3} ${140 + offset * 0.8}
                  M ${-40 + offset * 0.5} ${380 + offset * 0.6}
                  C ${120 - offset * 0.4} ${310 + offset}, ${260 + offset * 0.5} ${490 - offset * 0.4}, ${450 - offset * 0.2} ${400 + offset * 0.7}
                  M ${-50 + offset * 0.3} ${600 - offset * 0.5}
                  C ${140 + offset * 0.6} ${540 + offset * 0.3}, ${280 - offset * 0.3} ${680 - offset * 0.6}, ${460} ${590 + offset * 0.4}`}
              fill="none"
              stroke={`url(#topo-grad-${slideIndex})`}
              strokeWidth={ring % 2 === 0 ? "1.4" : "0.7"}
              strokeOpacity={0.25 + (ring % 3) * 0.18}
              initial={{ opacity: 0.4 }}
              animate={{
                opacity: [0.35, 0.7, 0.35],
                y: [0, ring % 2 === 0 ? -8 : 8, 0],
              }}
              transition={{
                duration: 7 + ring * 1.1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}
