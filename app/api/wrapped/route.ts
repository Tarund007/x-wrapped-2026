import { NextRequest, NextResponse } from "next/server";

interface TwitterApiIoTweet {
  id?: string;
  text?: string;
  fullText?: string;
  createdAt?: string;
  likeCount?: number;
  retweetCount?: number;
  replyCount?: number;
  isReply?: boolean;
  inReplyToId?: string | null;
  inReplyToUsername?: string | null;
  quoted_tweet?: unknown;
  retweeted_tweet?: unknown;
}

interface TwitterApiIoResponse {
  status?: string;
  code?: number;
  msg?: string;
  message?: string;
  data?: {
    tweets?: TwitterApiIoTweet[];
  };
  tweets?: TwitterApiIoTweet[];
  has_next_page?: boolean;
  next_cursor?: string;
}

interface NormalizedTweetPayload {
  id: string;
  text: string;
  createdAt: string;
  favoriteCount: number;
  retweetCount: number;
  replyCount: number;
  isReply: boolean;
  isRetweet: boolean;
  isQuote: boolean;
  inReplyToScreenName?: string;
}

interface CachedEntry {
  username: string;
  tweets: NormalizedTweetPayload[];
  expiresAt: number;
}

const CACHE_TTL_MS = 3600 * 1000; // 1 hour
const CACHE_CONTROL_HEADER = "public, s-maxage=3600, stale-while-revalidate=86400";
const memoryCache = new Map<string, CachedEntry>();

async function fetchWithRateLimitRetry(url: string, apiKey: string): Promise<Response> {
  const res = await fetch(url, {
    headers: { "X-API-Key": apiKey },
    cache: "no-store",
  });

  if (res.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return fetch(url, {
      headers: { "X-API-Key": apiKey },
      cache: "no-store",
    });
  }

  return res;
}

export async function GET(request: NextRequest) {
  const rawUsername = request.nextUrl.searchParams.get("username") || "";
  const handle = rawUsername.trim().replace(/^@+/, "");

  if (!handle || !/^[A-Za-z0-9_]{1,15}$/.test(handle)) {
    return NextResponse.json(
      {
        error: "INVALID_USERNAME",
        message:
          "Please enter a valid X @username (1–15 letters, numbers, or underscores).",
      },
      { status: 400 }
    );
  }

  const cacheKey = handle.toLowerCase();
  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(
      {
        username: cached.username,
        tweets: cached.tweets,
        cached: true,
      },
      {
        headers: {
          "Cache-Control": CACHE_CONTROL_HEADER,
        },
      }
    );
  }

  const apiKey = process.env.TWITTER_API_IO_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "API_UNAVAILABLE",
        message:
          "Instant @username lookup is not configured (missing TWITTER_API_IO_KEY). Try the Sample 2026 Profile or upload your .zip archive below.",
      },
      { status: 503 }
    );
  }

  try {
    const collected: NormalizedTweetPayload[] = [];
    const seenIds = new Set<string>();
    let cursor = "";
    const maxPages = 15; // ~20 tweets/page => up to ~300 posts
    const jan1_2026 = new Date("2026-01-01T00:00:00.000Z").getTime();

    for (let page = 0; page < maxPages; page++) {
      const url = new URL("https://api.twitterapi.io/twitter/user/last_tweets");
      url.searchParams.set("userName", handle);
      if (cursor) {
        url.searchParams.set("cursor", cursor);
      }

      const res = await fetchWithRateLimitRetry(url.toString(), apiKey);

      if (res.status === 401 || res.status === 402 || res.status === 429) {
        const reason =
          res.status === 429
            ? "X lookup is currently rate-limited."
            : "X lookup API key was rejected or has insufficient credits.";
        return NextResponse.json(
          {
            error: "API_UNAVAILABLE",
            message: `${reason} Try the Sample 2026 Profile or upload your .zip archive below.`,
          },
          { status: res.status }
        );
      }

      if (!res.ok) {
        return NextResponse.json(
          {
            error: "API_UNAVAILABLE",
            message: `Could not fetch @${handle} (HTTP ${res.status}). Try the Sample 2026 Profile or upload your .zip archive below.`,
          },
          { status: res.status }
        );
      }

      const json = (await res.json()) as TwitterApiIoResponse;
      const pageTweets = json.data?.tweets ?? json.tweets ?? [];

      if (!Array.isArray(pageTweets) || pageTweets.length === 0) {
        break;
      }

      let hitPre2026 = false;
      for (let i = 0; i < pageTweets.length; i++) {
        const t = pageTweets[i];
        const id = String(t.id || `page-${page}-idx-${i}`);
        if (seenIds.has(id)) continue;
        seenIds.add(id);

        const createdAt = t.createdAt ? new Date(t.createdAt) : null;
        if (!createdAt || isNaN(createdAt.getTime())) continue;

        if (createdAt.getTime() < jan1_2026) {
          hitPre2026 = true;
        }

        const text = t.fullText || t.text || "";
        const isRetweet = t.retweeted_tweet != null || text.startsWith("RT @");
        const isReply = Boolean(t.isReply || t.inReplyToId || t.inReplyToUsername);
        const isQuote = Boolean(t.quoted_tweet);

        collected.push({
          id,
          text,
          createdAt: createdAt.toISOString(),
          favoriteCount: Number(t.likeCount ?? 0),
          retweetCount: Number(t.retweetCount ?? 0),
          replyCount: Number(t.replyCount ?? 0),
          isReply,
          isRetweet,
          isQuote,
          inReplyToScreenName: t.inReplyToUsername || undefined,
        });
      }

      if (
        collected.length >= 300 ||
        hitPre2026 ||
        !json.has_next_page ||
        !json.next_cursor
      ) {
        break;
      }
      cursor = json.next_cursor;
    }

    if (collected.length === 0) {
      return NextResponse.json(
        {
          error: "NO_POSTS_FOUND",
          message: `No public posts found for @${handle}. Make sure the account is public or upload your .zip archive.`,
        },
        { status: 404 }
      );
    }

    memoryCache.set(cacheKey, {
      username: handle,
      tweets: collected,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return NextResponse.json(
      {
        username: handle,
        tweets: collected,
        cached: false,
      },
      {
        headers: {
          "Cache-Control": CACHE_CONTROL_HEADER,
        },
      }
    );
  } catch (err) {
    console.error("Error in /api/wrapped:", err);
    return NextResponse.json(
      {
        error: "API_UNAVAILABLE",
        message:
          "Network error while looking up @username. Try the Sample 2026 Profile or upload your .zip archive below.",
      },
      { status: 500 }
    );
  }
}
