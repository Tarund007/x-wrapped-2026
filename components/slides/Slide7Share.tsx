"use client";

import React, { useRef, useState } from "react";
import { toBlob, toPng } from "html-to-image";
import { Download, Share2, Check, Loader2, FolderArchive } from "lucide-react";
import { WrappedAnalytics } from "@/lib/types";
import { soundEngine } from "@/lib/sound";

async function inlineIconForExport(imgEl: HTMLImageElement | null): Promise<string | null> {
  if (!imgEl) return null;
  if (imgEl.src.startsWith("data:")) return imgEl.src;
  try {
    const res = await fetch("/icon.png");
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    imgEl.src = dataUrl;
    return dataUrl;
  } catch {
    return null;
  }
}

export function Slide7Share({
  data,
  onDownloadAll,
  isExportingAll = false,
}: {
  data: WrappedAnalytics;
  onDownloadAll?: () => Promise<void>;
  isExportingAll?: boolean;
}) {
  const posterRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLImageElement>(null);
  const [downloaded, setDownloaded] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const rawShareText = `My X Wrapped 2026:\n🏆 Archetype: ${data.archetype.title} (${data.archetype.rarity})\n📝 ${data.totalPosts} posts (${data.totalWords.toLocaleString()} words)\n❤️ ${data.totalLikesEarned.toLocaleString()} likes earned\n🦉 Peak Hour: ${data.peakHourLabel}\n\nGet yours: https://x-wrapped-2026-general-td.vercel.app/`;
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(rawShareText)}`;

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!posterRef.current) return;
    soundEngine.playClick();
    try {
      await inlineIconForExport(iconRef.current);
      const dataUrl = await toPng(posterRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `x-wrapped-2026-${data.username}.png`;
      link.href = dataUrl;
      link.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch (err) {
      console.error("Failed to export PNG", err);
    }
  };

  const handleShareOnX = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!posterRef.current || isSharing) return;
    soundEngine.playClick();
    setIsSharing(true);

    try {
      await inlineIconForExport(iconRef.current);
      const blob = await toBlob(posterRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });

      if (blob) {
        const pngFile = new File([blob], `x-wrapped-2026-${data.username}.png`, {
          type: "image/png",
        });

        // Tier 1: Mobile / Web Share Level 2
        if (
          typeof navigator !== "undefined" &&
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [pngFile] })
        ) {
          try {
            await navigator.share({
              files: [pngFile],
              text: rawShareText,
            });
            return;
          } catch (shareErr) {
            if ((shareErr as Error)?.name === "AbortError") {
              return;
            }
          }
        }

        // Tier 2: Desktop Clipboard + 600ms delay -> Twitter Intent
        if (
          typeof navigator !== "undefined" &&
          navigator.clipboard &&
          typeof ClipboardItem !== "undefined"
        ) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ "image/png": blob }),
            ]);
            setToast(
              "Summary card copied to clipboard! Press Ctrl+V (or Cmd+V) in X to attach it"
            );
            setTimeout(() => setToast(null), 5000);
          } catch (clipErr) {
            console.warn("Clipboard write failed:", clipErr);
          }
        }
      }

      setTimeout(() => {
        window.open(shareUrl, "_blank", "noopener,noreferrer");
      }, 600);
    } catch (err) {
      console.error("Share failed:", err);
      window.open(shareUrl, "_blank", "noopener,noreferrer");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="relative z-30 flex flex-col items-center gap-4 py-1">
      {/* 4:5 Summary Poster */}
      <div
        ref={posterRef}
        className="relative w-full overflow-hidden rounded-3xl border border-white/20 bg-[#050505] p-5 shadow-2xl"
      >
        {/* Subtle gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1ED760]/15 via-transparent to-[#FF2E93]/20" />

        <div className="relative flex items-center gap-3">
          <img
            ref={iconRef}
            src="/icon.png"
            alt="X Wrapped 2026"
            width={36}
            height={36}
            className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/20 shadow-[0_0_12px_rgba(30,215,96,0.45)]"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-sm sm:text-base font-black tracking-tight whitespace-nowrap text-white">
              X WRAPPED <span className="text-[#1ED760]">2026</span>
            </span>
            <span className="text-xs font-mono text-zinc-400 truncate">
              @{data.username}
            </span>
          </div>
        </div>

        <div className="relative mt-4 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5">
          <div className="font-mono text-[10px] uppercase text-[#00E5FF]">
            {data.archetype.rarity} ARCHETYPE
          </div>
          <div className="font-display text-xl font-extrabold text-white">
            {data.archetype.title}
          </div>
        </div>

        <div className="relative mt-3 grid grid-cols-2 gap-2.5 font-mono">
          <div className="rounded-2xl bg-white/[0.04] p-3">
            <div className="text-[10px] text-white/50">POSTS</div>
            <div className="font-display text-2xl font-bold text-[#1ED760]">
              {data.totalPosts.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-3">
            <div className="text-[10px] text-white/50">LIKES EARNED</div>
            <div className="font-display text-2xl font-bold text-[#FF2E93]">
              {data.totalLikesEarned.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-3">
            <div className="text-[10px] text-white/50">PEAK HOUR</div>
            <div className="font-display text-lg font-bold text-white">
              {data.peakHourLabel}
            </div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-3">
            <div className="text-[10px] text-white/50">TIMELINE TWIN</div>
            <div className="font-display text-lg font-bold text-[#00E5FF]">
              {data.timelineTwin.twin.city}
            </div>
          </div>
        </div>

        <div className="relative mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-white/45">
          <span>
            {data.topKeywords.length > 0
              ? `TOP: ${data.topKeywords.map((k) => `#${k}`).join(" ")}`
              : `@${data.username}`}
          </span>
          <span>100% CLIENT-SIDE</span>
        </div>
      </div>

      {/* Subtle Clipboard Toast */}
      {toast && (
        <div className="w-full rounded-xl border border-[#1ED760]/40 bg-[#1ED760]/15 px-3.5 py-2 text-center font-mono text-[11px] text-[#1ED760] backdrop-blur-md">
          {toast}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex w-full gap-3">
        <button
          onClick={handleDownload}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 py-3 font-display text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
        >
          {downloaded ? (
            <>
              <Check className="h-4 w-4 text-[#1ED760]" />
              Saved!
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Download PNG
            </>
          )}
        </button>

        <button
          onClick={handleShareOnX}
          disabled={isSharing}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#1ED760] py-3 font-display text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-60"
        >
          {isSharing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              Share on X
            </>
          )}
        </button>
      </div>

      {/* Download All 7 Slides (.zip) */}
      {onDownloadAll && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            void onDownloadAll();
          }}
          disabled={isExportingAll}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] py-2.5 font-mono text-xs font-semibold text-white/90 backdrop-blur-md transition hover:border-[#00E5FF]/60 hover:bg-white/10 disabled:opacity-60"
        >
          {isExportingAll ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00E5FF]" />
              <span>Exporting all 7 slides (.zip)...</span>
            </>
          ) : (
            <>
              <FolderArchive className="h-3.5 w-3.5 text-[#00E5FF]" />
              <span>Download All 7 Pages (.zip)</span>
            </>
          )}
        </button>
      )}

      {/* Compact Donate Support Banner */}
      <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 backdrop-blur-md">
        <span className="font-mono text-[10px] leading-snug text-white/70">
          Enjoyed your 2026 Wrapped? Help cover API &amp; server costs →
        </span>
        <a
          href="https://buymeacoffee.com/generaltd"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playClick();
          }}
          className="shrink-0 rounded-xl border border-[#1ED760]/40 bg-[#1ED760]/10 px-3 py-1.5 font-mono text-[11px] font-bold text-[#1ED760] transition hover:bg-[#1ED760]/20"
        >
          ☕ Donate to fuel it
        </a>
      </div>
    </div>
  );
}
