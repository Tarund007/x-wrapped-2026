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
    const url1 = new URL("https://api.twitterapi.io/twitter/user/last_tweets");
    url1.searchParams.set("userName", handle);

    const res1 = await fetch(url1.toString(), {
      headers: { "X-API-Key": apiKey },
      cache: "no-store",
    });

    if (!res1.ok) {
      const errText = await res1.text();
      console.error("[/api/wrapped] Upstream failed:", res1.status, errText);
      return NextResponse.json(
        {
          error: "UPSTREAM_ERROR",
          status: res1.status,
          message: errText,
        },
        { status: res1.status }
      );
    }

    const json1 = (await res1.json()) as TwitterApiIoResponse;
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

    // Page 2 (max 2 pages total, 5200ms delay for 0.2 QPS free-tier limit)
    if (!hitPre2026Page1 && json1.has_next_page && json1.next_cursor) {
      await new Promise((r) => setTimeout(r, 5200));

      const url2 = new URL("https://api.twitterapi.io/twitter/user/last_tweets");
      url2.searchParams.set("userName", handle);
      url2.searchParams.set("cursor", json1.next_cursor);

      const res2 = await fetch(url2.toString(), {
        headers: { "X-API-Key": apiKey },
        cache: "no-store",
      });

      if (!res2.ok) {
        const errText = await res2.text();
        console.error("[/api/wrapped] Upstream failed:", res2.status, errText);
        return NextResponse.json(
          {
            error: "UPSTREAM_ERROR",
            status: res2.status,
            message: errText,
          },
          { status: res2.status }
        );
      }

      const json2 = (await res2.json()) as TwitterApiIoResponse;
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
