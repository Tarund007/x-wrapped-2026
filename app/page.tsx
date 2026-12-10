"use client";

import React, { useEffect, useRef, useState } from "react";
import { HeroDropzone } from "@/components/HeroDropzone";
import { StoryPlayer } from "@/components/StoryPlayer";
import { parseXFiles } from "@/lib/xParser";
import { computeWrappedAnalytics } from "@/lib/analyticsEngine";
import { generateMock2026Data } from "@/lib/mockData";
import { ParsedTweet, WrappedAnalytics } from "@/lib/types";

interface ApiWrappedTweet extends Omit<ParsedTweet, "createdAt"> {
  createdAt: string;
}

export default function HomePage() {
  const [analytics, setAnalytics] = useState<WrappedAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMode, setLoadingMode] = useState<"zip" | "username" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profileCount, setProfileCount] = useState<number | null>(null);
  const [showLargeAccountModal, setShowLargeAccountModal] = useState(false);
  const hasIncrementedRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetch("/api/stats", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { count?: number }) => {
        if (active && typeof data.count === "number") {
          setProfileCount(data.count);
        }
      })
      .catch(() => {
        // Keep null if stats endpoint is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const incrementGlobalCounter = async () => {
    if (hasIncrementedRef.current) return;
    hasIncrementedRef.current = true;
    try {
      const res = await fetch("/api/stats", { method: "POST" });
      if (!res.ok) return;
      const data = (await res.json()) as { count?: number; unconfigured?: boolean };
      if (!data.unconfigured && typeof data.count === "number") {
        setProfileCount(data.count);
      }
    } catch {
      // Non-blocking
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    setIsLoading(true);
    setLoadingMode("zip");
    setError(null);
    try {
      const raw = await parseXFiles(files);
      if (raw.tweets.length === 0) {
        setError(
          "No tweets found in the uploaded file(s). Please upload your X archive .zip or tweets.js."
        );
        return;
      }
      const computed = computeWrappedAnalytics(
        raw.tweets,
        raw.likesGivenCount,
        raw.username
      );
      setAnalytics(computed);
      void incrementGlobalCounter();
    } catch (err) {
      console.error(err);
      setError("Failed to parse archive. Make sure it's a valid X .zip or .js file.");
    } finally {
      setIsLoading(false);
      setLoadingMode(null);
    }
  };

  const handleUsernameSubmit = async (rawUsername: string) => {
    setIsLoading(true);
    setLoadingMode("username");
    setError(null);
    try {
      const cleanHandle = rawUsername.trim().replace(/^@+/, "");
      const res = await fetch(
        `/api/wrapped?username=${encodeURIComponent(cleanHandle)}`
      );
      const data = (await res.json()) as {
        username?: string;
        tweets?: ApiWrappedTweet[];
        error?: string;
        message?: string;
        postCount?: number;
      };

      if (data.error === "LARGE_ACCOUNT" || (data.postCount && data.postCount > 500)) {
        setShowLargeAccountModal(true);
        return;
      }

      if (!res.ok || !data.tweets) {
        setError(
          data.message ||
            data.error ||
            "Could not fetch that @username. Try the Sample 2026 Profile or upload your .zip archive!"
        );
        return;
      }

      const normalizedTweets: ParsedTweet[] = data.tweets.map((t) => ({
        ...t,
        createdAt: new Date(t.createdAt),
      }));

      const computed = computeWrappedAnalytics(
        normalizedTweets,
        0,
        data.username || cleanHandle
      );
      setAnalytics(computed);
      void incrementGlobalCounter();
    } catch (err) {
      console.error(err);
      setError(
        "Failed to reach lookup API. Try the Sample 2026 Profile or upload your .zip archive!"
      );
    } finally {
      setIsLoading(false);
      setLoadingMode(null);
    }
  };

  const handleTrySample = () => {
    setError(null);
    const mock = generateMock2026Data();
    const computed = computeWrappedAnalytics(
      mock.tweets,
      mock.likesGivenCount,
      mock.username
    );
    setAnalytics(computed);
  };

  if (analytics) {
    return (
      <StoryPlayer
        data={analytics}
        onReset={() => {
          hasIncrementedRef.current = false;
          setAnalytics(null);
          setError(null);
        }}
      />
    );
  }

  return (
    <>
      <HeroDropzone
        onFilesSelected={handleFilesSelected}
        onUsernameSubmit={handleUsernameSubmit}
        onTrySample={handleTrySample}
        isLoading={isLoading}
        loadingMode={loadingMode}
        error={error}
        profileCount={profileCount}
      />

      {showLargeAccountModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setShowLargeAccountModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-white/15 bg-[#0D0D0D]/95 p-6 text-center shadow-[0_0_60px_rgba(30,215,96,0.2)] backdrop-blur-2xl"
          >
            <h2 className="font-display text-2xl font-extrabold text-white">
              I&apos;m sorry — too many posts for our free tier! 😅
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              X Wrapped 2026 is currently running on a free API tier, so instant
              @handle lookup can&apos;t process accounts with 500+ posts right now.
              Soon we&apos;ll upgrade it to handle large timelines!
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                onClick={() => {
                  setShowLargeAccountModal(false);
                  const el = document.getElementById("zip-dropzone");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "center" });
                    el.focus();
                  }
                }}
                className="w-full rounded-2xl bg-gradient-to-r from-[#1ED760] to-[#00E5FF] px-5 py-3.5 font-display text-sm font-bold text-black shadow-[0_0_24px_rgba(30,215,96,0.35)] transition hover:scale-[1.02] active:scale-[0.98]"
              >
                Upload Your X .zip Archive (Handles Unlimited Posts)
              </button>

              <button
                onClick={() => {
                  setShowLargeAccountModal(false);
                  handleTrySample();
                }}
                className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-3 font-display text-sm font-bold text-white transition hover:border-[#1ED760]/60 hover:bg-white/10"
              >
                Try Sample 2026 Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
