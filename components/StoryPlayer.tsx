"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, RotateCcw } from "lucide-react";
import JSZip from "jszip";
import { toBlob } from "html-to-image";
import { WrappedAnalytics } from "@/lib/types";
import { TopographicBg } from "./TopographicBg";
import { soundEngine } from "@/lib/sound";
import { Slide1Intro } from "./slides/Slide1Intro";
import { Slide2Receipts } from "./slides/Slide2Receipts";
import { Slide3Banger } from "./slides/Slide3Banger";
import { Slide4GuessAge } from "./slides/Slide4GuessAge";
import { Slide5TimelineTwin } from "./slides/Slide5TimelineTwin";
import { Slide6TradingCard } from "./slides/Slide6TradingCard";
import { Slide7Share } from "./slides/Slide7Share";

interface StoryPlayerProps {
  data: WrappedAnalytics;
  onReset: () => void;
}

const TOTAL_SLIDES = 7;
const SLIDE_DURATION_MS = 6000;

export function StoryPlayer({ data, onReset }: StoryPlayerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isExportingAll, setIsExportingAll] = useState(false);
  const lastTickRef = useRef<number>(Date.now());
  const exportSlideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleDownloadAllSlides = useCallback(async () => {
    if (isExportingAll) return;
    setIsExportingAll(true);
    soundEngine.playClick();

    try {
      // Wait for offscreen slides & animations to mount
      await new Promise((r) => setTimeout(r, 600));

      const zip = new JSZip();
      const names = [
        "01-intro-terrain.png",
        "02-x-receipts.png",
        "03-banger-of-2026.png",
        "04-x-age.png",
        "05-timeline-twin.png",
        "06-poster-card.png",
        "07-summary-poster.png",
      ];

      for (let i = 0; i < 7; i++) {
        const el = exportSlideRefs.current[i];
        if (!el) continue;
        const blob = await toBlob(el, { pixelRatio: 2, cacheBust: true });
        if (blob) {
          zip.file(names[i], blob);
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `x-wrapped-2026-${data.username}-all-slides.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export all slides:", err);
    } finally {
      setIsExportingAll(false);
    }
  }, [data.username, isExportingAll]);

  const goNext = useCallback(() => {
    setCurrentSlide((prev) => {
      if (prev < TOTAL_SLIDES - 1) {
        soundEngine.playWhoosh();
        setProgress(0);
        return prev + 1;
      }
      return prev;
    });
  }, []);

  const goPrev = useCallback(() => {
    setCurrentSlide((prev) => {
      if (prev > 0) {
        soundEngine.playClick();
        setProgress(0);
        return prev - 1;
      }
      setProgress(0);
      return prev;
    });
  }, []);

  // Auto-advance timer (paused on hold or on last slide)
  useEffect(() => {
    lastTickRef.current = Date.now();
    if (isPaused || currentSlide === TOTAL_SLIDES - 1) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setProgress((prev) => {
        const next = prev + (delta / SLIDE_DURATION_MS) * 100;
        if (next >= 100) {
          goNext();
          return 0;
        }
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPaused, currentSlide, goNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === " ") {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.muted = next;
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[#050505] sm:p-6">
      {/* Desktop ambient blurred glow */}
      <div className="pointer-events-none fixed inset-0 hidden sm:block overflow-hidden">
        <TopographicBg slideIndex={currentSlide} className="opacity-40 blur-2xl scale-110" />
      </div>

      {/* 9:16 Mobile-first Story Container */}
      <div
        className="relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[#050505] sm:h-[820px] sm:max-h-[92vh] sm:rounded-[32px] sm:border sm:border-white/15 sm:shadow-[0_0_80px_rgba(0,0,0,0.9)]"
        onPointerDown={() => setIsPaused(true)}
        onPointerUp={() => setIsPaused(false)}
        onPointerLeave={() => setIsPaused(false)}
      >
        <TopographicBg slideIndex={currentSlide} />

        {/* Top Segmented Progress Bars */}
        <div className="relative z-30 flex flex-col gap-3 px-4 pt-4">
          <div className="flex w-full gap-1.5">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
              const fill =
                idx < currentSlide
                  ? 100
                  : idx === currentSlide
                  ? currentSlide === TOTAL_SLIDES - 1
                    ? 100
                    : progress
                  : 0;
              return (
                <div
                  key={idx}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="h-full bg-white transition-all duration-75"
                    style={{ width: `${fill}%` }}
                  />
                </div>
              );
            })}
          </div>

          {/* Top Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold tracking-wider text-white/80 uppercase">
                @{data.username}
              </span>
              {data.isFallbackAllTime && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#00E5FF]">
                  All-Time Fallback
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleMute}
                className="rounded-full bg-black/40 p-2 text-white/80 backdrop-blur-md hover:bg-white/15 hover:text-white"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playClick();
                  onReset();
                }}
                className="rounded-full bg-black/40 p-2 text-white/80 backdrop-blur-md hover:bg-white/15 hover:text-white"
                title="Upload another archive"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Left / Right Tap Navigation Zones */}
        <div
          onClick={goPrev}
          className="absolute inset-y-20 left-0 z-20 w-1/4 cursor-pointer"
          aria-label="Previous slide"
        />
        <div
          onClick={goNext}
          className="absolute inset-y-20 right-0 z-20 w-1/4 cursor-pointer"
          aria-label="Next slide"
        />

        {/* Slide Content */}
        <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-8 pt-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.03, y: -12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex h-full w-full flex-col justify-center"
            >
              {currentSlide === 0 && <Slide1Intro data={data} />}
              {currentSlide === 1 && <Slide2Receipts data={data} />}
              {currentSlide === 2 && <Slide3Banger data={data} />}
              {currentSlide === 3 && (
                <Slide4GuessAge
                  data={data}
                  onInteract={() => setIsPaused(true)}
                />
              )}
              {currentSlide === 4 && <Slide5TimelineTwin data={data} />}
              {currentSlide === 5 && <Slide6TradingCard data={data} />}
              {currentSlide === 6 && (
                <Slide7Share
                  data={data}
                  onDownloadAll={handleDownloadAllSlides}
                  isExportingAll={isExportingAll}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Offscreen 7-Slide Export Container */}
      {isExportingAll && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -left-[9999px] top-0 flex flex-col gap-4"
        >
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              ref={(el) => {
                exportSlideRefs.current[idx] = el;
              }}
              className="relative flex h-[820px] w-[430px] flex-col justify-center overflow-hidden bg-[#050505] px-5 py-8"
            >
              <TopographicBg slideIndex={idx} />
              <div className="relative z-10">
                {idx === 0 && <Slide1Intro data={data} />}
                {idx === 1 && <Slide2Receipts data={data} />}
                {idx === 2 && <Slide3Banger data={data} />}
                {idx === 3 && <Slide4GuessAge data={data} onInteract={() => {}} />}
                {idx === 4 && <Slide5TimelineTwin data={data} />}
                {idx === 5 && <Slide6TradingCard data={data} />}
                {idx === 6 && <Slide7Share data={data} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
