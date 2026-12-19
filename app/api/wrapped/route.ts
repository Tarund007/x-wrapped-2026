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
  author?: {
    statusesCount?: number;
  };
}

interface TwitterApiIoResponse {
  data?: {
    tweets?: TwitterApiIoTweet[];
  };
  tweets?: TwitterApiIoTweet[];
  has_next_page?: boolean;
  next_cursor?: string;
}

interface SorsaPost {
  id: string;
  full_text?: string;
  created_at?: string;
  likes_count?: number;
  retweet_count?: number;
  reply_count?: number;
  is_reply?: boolean;
  in_reply_to_username?: string | null;
  retweeted_status?: unknown;
  quoted_status?: unknown;
  is_quote_status?: boolean;
  user?: { tweets_count?: number };
}

async function readPage(handle: string, key: string, sorsa: boolean, cursor?: string): Promise<TwitterApiIoResponse | NextResponse> {
  let res: Response;
  if (sorsa) {
    res = await fetch("https://api.sorsa.io/v3/user-tweets", {
      method: "POST",
      headers: { ApiKey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ username: handle, type: "posts", with_replies: true, next_cursor: cursor }),
      redirect: "error",
      cache: "no-store",
    });
  } else {
    const url = new URL("https://api.twitterapi.io/twitter/user/last_tweets");
    url.searchParams.set("userName", handle);
    if (cursor) url.searchParams.set("cursor", cursor);
    res = await fetch(url.toString(), { headers: { "X-API-Key": key }, cache: "no-store" });
  }
  if (!res.ok) {
    // Keep upstream error bodies out of the public response and logs.
    return NextResponse.json(
      { error: "UPSTREAM_ERROR", status: res.status, message: "Could not load public posts." },
      { status: res.status }
    );
  }
  if (!sorsa) return (await res.json()) as TwitterApiIoResponse;
  const data = (await res.json()) as { tweets: SorsaPost[]; next_cursor?: string | null };
  if (!Array.isArray(data?.tweets)) throw new Error("Invalid Sorsa timeline");
  return {
    tweets: data.tweets.map((post) => ({
      id: post.id,
      text: post.full_text,
      createdAt: post.created_at,
      likeCount: post.likes_count,
      retweetCount: post.retweet_count,
      replyCount: post.reply_count,
      isReply: post.is_reply,
      inReplyToUsername: post.in_reply_to_username,
      retweeted_tweet: post.retweeted_status,
      quoted_tweet: post.quoted_status ?? (post.is_quote_status || undefined),
      author: { statusesCount: post.user?.tweets_count },
    })),
    has_next_page: Boolean(data.next_cursor),
    next_cursor: data.next_cursor || undefined,
  };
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

  // An explicit Sorsa server key opts into metered reads, up to two pages per cache miss.
  const sorsaKey = process.env.SORSA_API_KEY?.trim();
  const apiKey = sorsaKey || process.env.TWITTER_API_IO_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "API_UNAVAILABLE",
        message:
          "Instant @username lookup is not configured (set SORSA_API_KEY or TWITTER_API_IO_KEY). Try the Sample 2026 Profile or upload your .zip archive below.",
      },
      { status: 503 }
    );
  }

  try {
    const collected: NormalizedTweetPayload[] = [];
    const seenIds = new Set<string>();
    const jan1_2026 = new Date("2026-01-01T00:00:00.000Z").getTime();

    const pushTweets = (pageTweets: TwitterApiIoTweet[], pageIndex: number) => {
      let hitPre2026 = false;
      for (let i = 0; i < pageTweets.length; i++) {
        const t = pageTweets[i];
        const id = String(t.id || `page-${pageIndex}-idx-${i}`);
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
      return hitPre2026;
    };

    // Page 1
    const json1 = await readPage(handle, apiKey, Boolean(sorsaKey));
    if (json1 instanceof NextResponse) return json1;
    const page1Tweets = json1.data?.tweets ?? json1.tweets ?? [];

    if (!Array.isArray(page1Tweets) || page1Tweets.length === 0) {
      return NextResponse.json(
        {
          error: "NO_POSTS_FOUND",
          message: `No public posts found for @${handle}. Make sure the account is public or upload your .zip archive.`,
        },
        { status: 404 }
      );
    }

    const statusesCount = page1Tweets[0]?.author?.statusesCount ?? 0;
    if (statusesCount > 500) {
      return NextResponse.json(
        {
          error: "LARGE_ACCOUNT",
          postCount: statusesCount,
        },
        { status: 422 }
      );
    }

    const hitPre2026Page1 = pushTweets(page1Tweets, 0);

    // Keep the two-page cap. Only the legacy provider needs the free-tier delay.
    if (!hitPre2026Page1 && json1.has_next_page && json1.next_cursor) {
      if (!sorsaKey) await new Promise((r) => setTimeout(r, 5200));
      const json2 = await readPage(handle, apiKey, Boolean(sorsaKey), json1.next_cursor);
      if (json2 instanceof NextResponse) return json2;
      const page2Tweets = json2.data?.tweets ?? json2.tweets ?? [];
      if (Array.isArray(page2Tweets) && page2Tweets.length > 0) {
        pushTweets(page2Tweets, 1);
      }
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
    console.error("[/api/wrapped] Unexpected error:", err);
    return NextResponse.json(
      {
        error: "UPSTREAM_ERROR",
        status: 500,
        message: "Network error while looking up @username.",
      },
      { status: 500 }
    );
  }
}
