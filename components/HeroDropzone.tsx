"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  Sparkles,
  ShieldCheck,
  HelpCircle,
  X,
  FileArchive,
  Loader2,
  AtSign,
  ArrowRight,
} from "lucide-react";
import { TopographicBg } from "./TopographicBg";
import { soundEngine } from "@/lib/sound";

interface HeroDropzoneProps {
  onFilesSelected: (files: File[]) => Promise<void>;
  onUsernameSubmit: (username: string) => Promise<void>;
  onTrySample: () => void;
  isLoading: boolean;
  loadingMode: "zip" | "username" | null;
  error: string | null;
  profileCount: number | null;
}

const LOADING_MESSAGES = [
  "Mapping your 2026 terrain...",
  "Scanning 2026 timeline...",
  "Calculating reply ratios...",
  "Finding your Timeline Twin...",
];

export function HeroDropzone({
  onFilesSelected,
  onUsernameSubmit,
  onTrySample,
  isLoading,
  loadingMode,
  error,
  profileCount,
}: HeroDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);
  const [username, setUsername] = useState("");
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setLoadingMsgIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [isLoading]);

  const handleUsernameFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || isLoading) return;
    soundEngine.playWhoosh();
    await onUsernameSubmit(username.trim());
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        soundEngine.playClick();
        await onFilesSelected(files);
      }
    },
    [onFilesSelected]
  );

  const handleFileInput = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      if (files.length > 0) {
        soundEngine.playClick();
        await onFilesSelected(files);
      }
    },
    [onFilesSelected]
  );

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#050505] px-4 py-10">
      <TopographicBg slideIndex={0} />

      {/* Top Navigation Header */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-center gap-2.5">
          <img
            src="/icon.png"
            alt="X Wrapped 2026"
            className="h-6 w-6 rounded-lg shadow-[0_0_12px_rgba(0,229,255,0.55)]"
          />
          <span className="font-display text-sm font-extrabold tracking-tight text-white">
            X WRAPPED <span className="text-[#1ED760]">2026</span>
          </span>
        </div>

        <a
          href="https://buymeacoffee.com/generaltd"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 font-mono text-xs sm:text-sm text-white/85 backdrop-blur-md transition hover:border-[#1ED760]/60 hover:bg-[#1ED760]/15 hover:text-white"
        >
          <span className="sm:hidden">☕ Fuel it</span>
          <span className="hidden sm:inline">☕ Donate to fuel it</span>
        </a>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 mt-10 flex w-full max-w-lg flex-col items-center text-center"
      >
        {/* Prominent 112x112 Hero Brand Icon */}
        <div className="relative mb-5">
          <div className="absolute -inset-3 animate-pulse rounded-[32px] bg-gradient-to-tr from-[#1ED760]/35 via-[#00E5FF]/30 to-[#FF2E93]/25 blur-xl" />
          <img
            src="/icon.png"
            alt="X Wrapped 2026"
            className="relative h-28 w-28 rounded-[26px] border border-white/20 object-cover shadow-[0_0_35px_rgba(30,215,96,0.35)]"
          />
        </div>
        {/* Privacy Trust Pill */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-mono text-white/80 backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 text-[#1ED760]" />
          <span>No X Login • Instant @Handle or 100% Client-Side .zip</span>
        </div>

        {/* Real-Time Global Counter Badge */}
        {profileCount !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#1ED760]/25 bg-black/50 px-3.5 py-1 font-mono text-[11px] text-white/85 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1ED760] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1ED760]" />
            </span>
            <span>
              {profileCount > 0
                ? `${profileCount.toLocaleString()} X profiles wrapped in 2026`
                : "Be the first to wrap your 2026"}
            </span>
          </motion.div>
        )}

        {/* Display Header */}
        <h1 className="font-display max-w-full text-[clamp(2.1rem,9.5vw,4.5rem)] font-extrabold leading-none tracking-tight text-white">
          X WRAPPED{" "}
          <span className="bg-gradient-to-r from-[#1ED760] via-[#00E5FF] to-[#FF2E93] bg-clip-text text-transparent">
            2026
          </span>
        </h1>
        <p className="mt-2.5 max-w-md text-sm text-white/65 sm:text-base">
          Your year on the timeline, decoded into 7 interactive stories.
        </p>

        {/* Instant @username Lookup Bar */}
        <form
          onSubmit={handleUsernameFormSubmit}
          className="mt-7 flex w-full flex-col gap-2.5 sm:flex-row"
        >
          <div className="relative flex-1">
            <AtSign className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00E5FF]" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@general__td"
              disabled={isLoading}
              aria-label="X username"
              className="w-full rounded-2xl border border-white/20 bg-white/[0.06] py-3.5 pl-10 pr-4 font-mono text-sm text-white placeholder:text-white/35 backdrop-blur-xl transition focus:border-[#00E5FF] focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/30 disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !username.trim()}
            className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-[#1ED760] to-[#1ED760] px-5 py-3.5 font-display text-sm font-bold text-black shadow-[0_0_28px_rgba(0,229,255,0.35)] transition-all hover:scale-[1.02] hover:shadow-[0_0_36px_rgba(30,215,96,0.5)] active:scale-[0.98] disabled:opacity-45 disabled:hover:scale-100"
          >
            {isLoading && loadingMode === "username" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Generate Instantly</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </form>

        {/* Animated Loading Status */}
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div
              key={loadingMsgIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mt-3 flex items-center gap-2.5 font-mono text-xs text-[#00E5FF]"
            >
              <motion.img
                src="/icon.png"
                alt="Loading"
                animate={{ rotate: 360, scale: [1, 1.12, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="h-5 w-5 rounded-md shadow-[0_0_10px_rgba(30,215,96,0.6)]"
              />
              <span>{LOADING_MESSAGES[loadingMsgIndex]}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Divider */}
        <div className="my-5 flex w-full items-center gap-3">
          <div className="h-px flex-1 bg-white/15" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-white/45">
            OR upload full .zip archive for deeper stats
          </span>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        {/* Dropzone */}
        <div
          id="zip-dropzone"
          tabIndex={-1}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`group relative flex w-full cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-6 transition-all duration-300 backdrop-blur-xl ${
            isDragging
              ? "border-[#1ED760] bg-[#1ED760]/10 scale-[1.02]"
              : "border-white/20 bg-white/[0.03] hover:border-[#00E5FF]/60 hover:bg-white/[0.06]"
          }`}
        >
          <input
            type="file"
            multiple
            accept=".zip,.js,.json"
            onChange={handleFileInput}
            className="absolute inset-0 cursor-pointer opacity-0"
            disabled={isLoading}
          />

          {isLoading && loadingMode === "zip" ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <Loader2 className="h-8 w-8 animate-spin text-[#1ED760]" />
              <p className="font-mono text-xs text-white/80">
                {LOADING_MESSAGES[loadingMsgIndex]}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1ED760]/20 to-[#00E5FF]/20 border border-white/10 group-hover:scale-110 transition-transform">
                <UploadCloud className="h-6 w-6 text-[#1ED760]" />
              </div>
              <p className="text-sm font-semibold text-white">
                Drop your X Archive <span className="text-[#00E5FF]">.zip</span> here
              </p>
              <p className="mt-1 font-mono text-[11px] text-white/50">
                or standalone tweets.js / note-tweet.js / like.js
              </p>
            </>
          )}
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 w-full rounded-xl border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-4 py-2.5 text-xs font-mono text-[#FF2E93]"
          >
            {error}
          </motion.div>
        )}

        {/* Try Sample Button */}
        <button
          onClick={() => {
            soundEngine.playWhoosh();
            onTrySample();
          }}
          disabled={isLoading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-6 py-3 font-display text-sm font-bold text-white transition-all hover:border-[#1ED760]/60 hover:bg-white/10 active:scale-[0.98] disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4 text-[#1ED760]" />
          Try Sample 2026 Profile
        </button>

        {/* How to get your X data */}
        <button
          onClick={() => {
            soundEngine.playClick();
            setShowHowTo(true);
          }}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-mono text-white/55 hover:text-white transition-colors"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          How to get your X data in 3 steps
        </button>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showHowTo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setShowHowTo(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-white/15 bg-[#0D0D0D] p-6 text-left shadow-2xl"
            >
              <button
                onClick={() => setShowHowTo(false)}
                className="absolute right-4 top-4 rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 text-[#1ED760] font-mono text-xs uppercase tracking-wider mb-2">
                <FileArchive className="h-4 w-4" />
                Archive Guide
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                Get your X data in 3 steps
              </h2>

              <ol className="mt-5 space-y-4 text-sm text-white/80">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1ED760]/20 font-mono text-xs font-bold text-[#1ED760]">
                    1
                  </span>
                  <span>
                    Open X and go to{" "}
                    <strong className="text-white">
                      Settings → Your Account → Download an archive of your data
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00E5FF]/20 font-mono text-xs font-bold text-[#00E5FF]">
                    2
                  </span>
                  <span>
                    Verify your password and request the archive. X will email you
                    when the <code className="font-mono text-[#00E5FF]">.zip</code> is
                    ready.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF2E93]/20 font-mono text-xs font-bold text-[#FF2E93]">
                    3
                  </span>
                  <span>
                    Drop the entire <code className="font-mono text-[#FF2E93]">.zip</code>{" "}
                    (or <code className="font-mono">data/tweets.js</code>) right here.
                    Everything runs locally in your browser.
                  </span>
                </li>
              </ol>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
