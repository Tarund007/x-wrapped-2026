import JSZip from "jszip";
import { ParsedTweet } from "./types";

export interface XArchiveRawData {
  tweets: ParsedTweet[];
  likesGivenCount: number;
  username: string;
}

/**
 * Strips `window.YTD.<type>.part<N> = ` prefix from X archive JS files
 * and parses the underlying JSON array.
 */
export function parseYtdJsContent(rawText: string): unknown[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  // Match `window.YTD.something.part0 = ` or similar assignment
  const eqIndex = trimmed.indexOf("=");
  const jsonPart =
    trimmed.startsWith("window.YTD") && eqIndex !== -1
      ? trimmed.slice(eqIndex + 1).trim()
      : trimmed;

  // Remove trailing semicolon if present
  const cleanJson = jsonPart.endsWith(";") ? jsonPart.slice(0, -1).trim() : jsonPart;

  try {
    const parsed = JSON.parse(cleanJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface RawTweetItem {
  tweet?: {
    id_str?: string;
    id?: string;
    full_text?: string;
    text?: string;
    created_at?: string;
    favorite_count?: string | number;
    retweet_count?: string | number;
    in_reply_to_status_id_str?: string;
    in_reply_to_screen_name?: string;
    is_quote_status?: boolean;
    quoted_status_id_str?: string;
  };
  noteTweet?: {
    noteTweetId?: string;
    createdAt?: string;
    core?: {
      text?: string;
    };
  };
}

function extractTweetsFromArray(items: unknown[]): ParsedTweet[] {
  const result: ParsedTweet[] = [];

  for (let idx = 0; idx < items.length; idx++) {
    const raw = items[idx] as RawTweetItem;

    if (raw.tweet) {
      const t = raw.tweet;
      const text = t.full_text || t.text || "";
      const createdAt = t.created_at ? new Date(t.created_at) : null;
      if (!createdAt || isNaN(createdAt.getTime())) continue;

      const isRetweet = text.startsWith("RT @");
      const isReply = Boolean(t.in_reply_to_status_id_str || t.in_reply_to_screen_name);
      const isQuote = Boolean(t.is_quote_status || t.quoted_status_id_str);

      result.push({
        id: String(t.id_str || t.id || `tweet-${idx}`),
        text,
        createdAt,
        favoriteCount: Number(t.favorite_count ?? 0),
        retweetCount: Number(t.retweet_count ?? 0),
        isReply,
        isRetweet,
        isQuote,
        inReplyToScreenName: t.in_reply_to_screen_name,
      });
    } else if (raw.noteTweet) {
      const nt = raw.noteTweet;
      const text = nt.core?.text || "";
      const createdAt = nt.createdAt ? new Date(nt.createdAt) : null;
      if (!text || !createdAt || isNaN(createdAt.getTime())) continue;

      result.push({
        id: String(nt.noteTweetId || `note-${idx}`),
        text,
        createdAt,
        favoriteCount: 0,
        retweetCount: 0,
        isReply: false,
        isRetweet: false,
        isQuote: false,
      });
    }
  }

  return result;
}

export async function parseXFiles(files: File[]): Promise<XArchiveRawData> {
  let tweets: ParsedTweet[] = [];
  let likesGivenCount = 0;
  let username = "x_user";

  for (const file of files) {
    const lowerName = file.name.toLowerCase();

    if (lowerName.endsWith(".zip")) {
      const zip = await JSZip.loadAsync(file);
      const entries = Object.keys(zip.files);

      for (const path of entries) {
        const lowerPath = path.toLowerCase();
        if (zip.files[path].dir) continue;

        if (
          lowerPath.endsWith("tweets.js") ||
          lowerPath.endsWith("tweet.js") ||
          lowerPath.includes("tweets-part") ||
          lowerPath.endsWith("note-tweet.js")
        ) {
          const content = await zip.files[path].async("string");
          const parsedArr = parseYtdJsContent(content);
          tweets = tweets.concat(extractTweetsFromArray(parsedArr));
        } else if (lowerPath.endsWith("like.js")) {
          const content = await zip.files[path].async("string");
          const parsedArr = parseYtdJsContent(content);
          likesGivenCount += parsedArr.length;
        } else if (lowerPath.endsWith("account.js")) {
          const content = await zip.files[path].async("string");
          const parsedArr = parseYtdJsContent(content) as Array<{
            account?: { username?: string };
          }>;
          if (parsedArr[0]?.account?.username) {
            username = parsedArr[0].account.username;
          }
        }
      }
    } else if (lowerName.endsWith(".js") || lowerName.endsWith(".json")) {
      const content = await file.text();
      const parsedArr = parseYtdJsContent(content);

      if (lowerName.includes("like")) {
        likesGivenCount += parsedArr.length;
      } else {
        tweets = tweets.concat(extractTweetsFromArray(parsedArr));
      }
    }
  }

  // Deduplicate tweets by id
  const seen = new Set<string>();
  const uniqueTweets: ParsedTweet[] = [];
  for (const t of tweets) {
    if (!seen.has(t.id)) {
      seen.add(t.id);
      uniqueTweets.push(t);
    }
  }

  return {
    tweets: uniqueTweets,
    likesGivenCount,
    username,
  };
}
