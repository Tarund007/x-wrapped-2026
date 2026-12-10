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
      };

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
    <HeroDropzone
      onFilesSelected={handleFilesSelected}
      onUsernameSubmit={handleUsernameSubmit}
      onTrySample={handleTrySample}
      isLoading={isLoading}
      loadingMode={loadingMode}
      error={error}
      profileCount={profileCount}
    />
  );
}
