import {
  ArchetypeResult,
  ParsedTweet,
  TimelineTwin,
  WrappedAnalytics,
} from "./types";

const STOP_WORDS = new Set([
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for",
  "not", "on", "with", "he", "as", "you", "do", "at", "this", "but", "his",
  "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my",
  "one", "all", "would", "there", "their", "what", "so", "up", "out", "if",
  "about", "who", "get", "which", "go", "me", "when", "make", "can", "like",
  "time", "no", "just", "him", "know", "take", "people", "into", "year", "your",
  "good", "some", "could", "them", "see", "other", "than", "then", "now", "look",
  "only", "come", "its", "over", "think", "also", "back", "after", "use", "two",
  "how", "our", "work", "first", "well", "way", "even", "new", "want", "because",
  "any", "these", "give", "day", "most", "us", "is", "are", "was", "were", "been",
  "has", "had", "im", "i'm", "it's", "its", "dont", "don't", "rt", "https", "http",
  "tco", "amp", "lol", "lmao", "yeah", "yes", "nah", "bro", "literally", "really",
  "very", "much", "more", "got", "still", "going", "need", "feel", "thing", "things",
]);

const SLANG_TERMS = [
  "fr", "ngl", "tbh", "imo", "lowkey", "highkey", "slay", "vibe", "vibes",
  "cooked", "locked in", "based", "cringe", "ratio", "delulu", "sus", "bet",
  "no cap", "deadass", "rizz", "aura", "brainrot", "unhinged", "real", "lfg",
  "gm", "gn", "wagmi", "ship", "shipped", "grinding", "irl", "fomo", "stan",
];

const TIMELINE_TWINS: TimelineTwin[] = [
  { id: "tokyo", city: "Tokyo", country: "Japan", handle: "@neon_shibuya", archetype: "Midnight Design Engineer", bio: "74% late-night replies, obsessed with AI, typography & convenience store coffee.", nightOwlScore: 88, replyRatioTarget: 65, topics: ["ai", "design", "ui", "code", "ship"], accentColor: "#00E5FF" },
  { id: "sf", city: "San Francisco", country: "USA", handle: "@founder_mode_sf", archetype: "Build-in-Public Grinder", bio: "Ships at 11 PM, tweets MRR screenshots, and debates agentic workflows.", nightOwlScore: 72, replyRatioTarget: 45, topics: ["ai", "startup", "build", "product", "tech"], accentColor: "#1ED760" },
  { id: "london", city: "London", country: "UK", handle: "@soho_banter", archetype: "Dry-Wit Reply Sniper", bio: "Punctual sarcasm during morning commute, undefeated in quote-tweet commentary.", nightOwlScore: 40, replyRatioTarget: 78, topics: ["music", "film", "work", "life", "london"], accentColor: "#FF2E93" },
  { id: "berlin", city: "Berlin", country: "Germany", handle: "@berghain_synth", archetype: "3 AM Electronic Purist", bio: "Posts cryptic one-liners at 3 AM about modular synths and brutalist architecture.", nightOwlScore: 95, replyRatioTarget: 35, topics: ["music", "art", "night", "sound", "berlin"], accentColor: "#8A2BE2" },
  { id: "nyc", city: "New York", country: "USA", handle: "@les_espresso", archetype: "Main Character Chronicler", bio: "Turns every subway delay into a 12-part observational thread.", nightOwlScore: 60, replyRatioTarget: 52, topics: ["city", "food", "art", "people", "today"], accentColor: "#FF2E93" },
  { id: "seoul", city: "Seoul", country: "South Korea", handle: "@gangnam_pixel", archetype: "Aesthetic Curator", bio: "Curates hyper-clean moodboards, gaming clips, and late-night ramen takes.", nightOwlScore: 82, replyRatioTarget: 40, topics: ["game", "design", "music", "video", "style"], accentColor: "#00E5FF" },
  { id: "toronto", city: "Toronto", country: "Canada", handle: "@6ix_observer", archetype: "Cozy Timeline Regular", bio: "Always in the replies cheering on friends and posting winter weather complaints.", nightOwlScore: 55, replyRatioTarget: 70, topics: ["friends", "love", "music", "vibes", "good"], accentColor: "#1ED760" },
  { id: "paris", city: "Paris", country: "France", handle: "@rive_gauche_txt", archetype: "Cinema & Culture Critic", bio: "Drops razor-sharp film takes and effortlessly cool weekend photo dumps.", nightOwlScore: 68, replyRatioTarget: 48, topics: ["film", "art", "book", "culture", "photo"], accentColor: "#8A2BE2" },
  { id: "singapore", city: "Singapore", country: "Singapore", handle: "@merlion_dev", archetype: "Full-Stack Speedrunner", bio: "Benchmarks frameworks at lunch and ships side projects before dinner.", nightOwlScore: 62, replyRatioTarget: 50, topics: ["code", "dev", "web", "app", "data"], accentColor: "#00E5FF" },
  { id: "austin", city: "Austin", country: "USA", handle: "@taco_telemetry", archetype: "Hardware & Meme Hybrid", bio: "Half deep-dive engineering threads, half unhinged breakfast taco discourse.", nightOwlScore: 45, replyRatioTarget: 58, topics: ["tech", "data", "fun", "food", "build"], accentColor: "#1ED760" },
  { id: "melbourne", city: "Melbourne", country: "Australia", handle: "@fitzroy_roast", archetype: "Early Bird Espresso Poster", bio: "Already 4 tweets deep before the rest of the timeline wakes up.", nightOwlScore: 18, replyRatioTarget: 62, topics: ["coffee", "morning", "music", "run", "day"], accentColor: "#1ED760" },
  { id: "amsterdam", city: "Amsterdam", country: "Netherlands", handle: "@canal_frames", archetype: "Open-Source Minimalist", bio: "Clean commits, thoughtful replies, zero drama, maximum signal.", nightOwlScore: 35, replyRatioTarget: 55, topics: ["open", "code", "design", "web", "simple"], accentColor: "#00E5FF" },
  { id: "sao_paulo", city: "São Paulo", country: "Brazil", handle: "@paulista_chaos", archetype: "High-Energy Meme Architect", bio: "Unmatched reaction-image game and 24/7 football + pop culture commentary.", nightOwlScore: 78, replyRatioTarget: 68, topics: ["game", "meme", "music", "watch", "lol"], accentColor: "#FF2E93" },
  { id: "stockholm", city: "Stockholm", country: "Sweden", handle: "@nordic_grid", archetype: "Systems & Sound Designer", bio: "Obsessed with clean grids, ambient playlists, and Scandinavian minimalism.", nightOwlScore: 42, replyRatioTarget: 38, topics: ["design", "sound", "clean", "system", "minimal"], accentColor: "#00E5FF" },
  { id: "mumbai", city: "Mumbai", country: "India", handle: "@bandra_shipper", archetype: "Late-Night Indie Hacker", bio: "Chai-fueled shipping sprees, cricket score reactions, and AI demos.", nightOwlScore: 85, replyRatioTarget: 60, topics: ["ai", "build", "ship", "code", "india"], accentColor: "#1ED760" },
  { id: "la", city: "Los Angeles", country: "USA", handle: "@silverlake_reel", archetype: "Creator Economy Insider", bio: "Tracks every algorithm shift, viral format, and Erewhon smoothie drop.", nightOwlScore: 64, replyRatioTarget: 46, topics: ["video", "creator", "brand", "music", "film"], accentColor: "#FF2E93" },
  { id: "zurich", city: "Zurich", country: "Switzerland", handle: "@alpine_quant", archetype: "Precision Data Nerd", bio: "Charts, benchmarks, and calm, well-sourced replies that end arguments.", nightOwlScore: 30, replyRatioTarget: 42, topics: ["data", "math", "research", "paper", "ai"], accentColor: "#8A2BE2" },
  { id: "madrid", city: "Madrid", country: "Spain", handle: "@sol_nocturno", archetype: "After-Hours Storyteller", bio: "Dinner at 10 PM, peak timeline activity at 1 AM, vibes immaculate.", nightOwlScore: 90, replyRatioTarget: 64, topics: ["night", "food", "friends", "music", "life"], accentColor: "#FF2E93" },
  { id: "dublin", city: "Dublin", country: "Ireland", handle: "@liffey_wit", archetype: "Poetic Shitposter", bio: "Turns mundane Tuesday errands into literary-grade one-liners.", nightOwlScore: 52, replyRatioTarget: 56, topics: ["write", "book", "funny", "day", "life"], accentColor: "#1ED760" },
  { id: "taipei", city: "Taipei", country: "Taiwan", handle: "@taipei_101_bit", archetype: "Night Market Technologist", bio: "Chips, keyboards, night market snacks, and 2 AM hardware teardowns.", nightOwlScore: 84, replyRatioTarget: 50, topics: ["tech", "hardware", "food", "code", "night"], accentColor: "#00E5FF" },
];

function formatHourLabel(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${period}`;
}

function getChronotype(peakHour: number): string {
  if (peakHour >= 0 && peakHour < 5) return "Certified Night Owl";
  if (peakHour >= 5 && peakHour < 10) return "Early Bird Poster";
  if (peakHour >= 10 && peakHour < 17) return "Daylight Timeline Regular";
  if (peakHour >= 17 && peakHour < 21) return "Prime-Time Broadcaster";
  return "Late-Night Doomscroller";
}

function getNovelComparison(words: number): { title: string; ratio: string } {
  const novels = [
    { title: "The Great Gatsby", words: 47094 },
    { title: "The Hobbit", words: 95356 },
    { title: "Dune", words: 188000 },
  ];
  const chosen = words > 100000 ? novels[2] : words > 40000 ? novels[1] : novels[0];
  const ratio = (words / chosen.words).toFixed(2);
  return { title: chosen.title, ratio: `${ratio}x` };
}

export function computeWrappedAnalytics(
  allTweets: ParsedTweet[],
  likesGivenCount: number,
  username: string
): WrappedAnalytics {
  const tweets2026 = allTweets.filter((t) => t.createdAt.getFullYear() === 2026);
  const isFallbackAllTime = tweets2026.length < 5;
  const activeTweets = isFallbackAllTime ? allTweets : tweets2026;
  const yearLabel = isFallbackAllTime ? "All-Time" : "2026";

  const totalPosts = activeTweets.length;

  let totalWords = 0;
  let totalLikesEarned = 0;
  let totalRetweetsEarned = 0;
  let replyCount = 0;
  let quoteCount = 0;
  let originalCount = 0;

  const hourlyDistribution = new Array(24).fill(0);
  const dailyCounts = new Map<string, number>();
  const wordFreq = new Map<string, number>();

  let slangHits = 0;
  let emojiCount = 0;
  const emojiRegex = /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu;

  const normalizedUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, "");

  for (const t of activeTweets) {
    const isRetweet = t.isRetweet || t.text.startsWith("RT @");

    // Strip "RT @handle:" prefix, URLs, and @mentions before word count & topic extraction
    const cleanText = t.text
      .replace(/^RT\s+@[A-Za-z0-9_]+:\s*/i, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/@[A-Za-z0-9_]+/g, "")
      .trim();

    const words = cleanText.split(/\s+/).filter(Boolean);
    totalWords += words.length;

    // Only count likes & retweets earned on user-authored posts (exclude RTs)
    if (!isRetweet) {
      totalLikesEarned += Number(t.favoriteCount || 0);
      totalRetweetsEarned += Number(t.retweetCount || 0);
    }

    if (t.isReply) replyCount++;
    else if (t.isQuote) quoteCount++;
    else originalCount++;

    const hour = t.createdAt.getHours();
    hourlyDistribution[hour]++;

    const dateKey = t.createdAt.toISOString().slice(0, 10);
    dailyCounts.set(dateKey, (dailyCounts.get(dateKey) || 0) + 1);

    const lower = cleanText.toLowerCase();
    for (const slang of SLANG_TERMS) {
      if (lower.includes(slang)) slangHits++;
    }

    const emojis = cleanText.match(emojiRegex);
    if (emojis) emojiCount += emojis.length;

    for (const w of words) {
      const normalized = w.toLowerCase().replace(/[^a-z0-9_]/g, "");
      if (
        normalized.length >= 3 &&
        !STOP_WORDS.has(normalized) &&
        normalized !== normalizedUsername &&
        !/^\d+$/.test(normalized)
      ) {
        wordFreq.set(normalized, (wordFreq.get(normalized) || 0) + 1);
      }
    }
  }

  const safeTotal = Math.max(1, totalPosts);
  const replyRatio = Math.round((replyCount / safeTotal) * 100);
  const quoteRatio = Math.round((quoteCount / safeTotal) * 100);
  const originalRatio = Math.max(0, 100 - replyRatio - quoteRatio);

  // Peak hour
  let peakHour = 0;
  let maxHourCount = -1;
  for (let h = 0; h < 24; h++) {
    if (hourlyDistribution[h] > maxHourCount) {
      maxHourCount = hourlyDistribution[h];
      peakHour = h;
    }
  }

  // Busiest day
  let busiestDate = "2026-01-01";
  let busiestCount = 0;
  for (const [date, count] of dailyCounts.entries()) {
    if (count > busiestCount) {
      busiestCount = count;
      busiestDate = date;
    }
  }

  // Longest streak
  const sortedDates = Array.from(dailyCounts.keys()).sort();
  let longestStreakDays = sortedDates.length > 0 ? 1 : 0;
  let currentStreak = sortedDates.length > 0 ? 1 : 0;
  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1]);
    const curr = new Date(sortedDates[i]);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      currentStreak++;
      if (currentStreak > longestStreakDays) longestStreakDays = currentStreak;
    } else {
      currentStreak = 1;
    }
  }

  // Banger tweet (exclude retweets so user's own authored post wins)
  const authoredTweets = activeTweets.filter(
    (t) => !t.isRetweet && !t.text.startsWith("RT @")
  );
  const bangerPool = authoredTweets.length > 0 ? authoredTweets : activeTweets;
  const bangerTweet =
    [...bangerPool].sort(
      (a, b) =>
        b.favoriteCount + b.retweetCount * 2 - (a.favoriteCount + a.retweetCount * 2)
    )[0] || {
      id: "0",
      text: "No authored posts found for this period.",
      createdAt: new Date(),
      favoriteCount: 0,
      retweetCount: 0,
      isReply: false,
      isRetweet: false,
      isQuote: false,
    };

  // Top keywords (exact extracted words, no synthetic padding)
  const topKeywords = Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([word]) => word);

  // Poster Age calculation
  const slangRate = slangHits / safeTotal;
  const emojiDensity = emojiCount / safeTotal;
  const lateNightPosts =
    hourlyDistribution[22] +
    hourlyDistribution[23] +
    hourlyDistribution[0] +
    hourlyDistribution[1] +
    hourlyDistribution[2] +
    hourlyDistribution[3];
  const nightOwlFactor = Math.round((lateNightPosts / safeTotal) * 100);

  let rawAge = 27;
  rawAge -= Math.min(8, slangRate * 14);
  rawAge -= Math.min(4, emojiDensity * 2.5);
  rawAge -= nightOwlFactor > 35 ? 3 : 0;
  if (replyRatio > 60) rawAge += 2;
  const calculatedPosterAge = Math.max(16, Math.min(48, Math.round(rawAge)));

  const ageVerdict =
    calculatedPosterAge <= 21
      ? "Chronically Online Gen-Z"
      : calculatedPosterAge <= 27
      ? "Peak Millennial-Z Hybrid"
      : calculatedPosterAge <= 34
      ? "Seasoned Timeline Veteran"
      : "Distinguished Elder Poster";

  // Timeline Twin matching
  let bestTwin = TIMELINE_TWINS[0];
  let bestScore = -1;
  for (const twin of TIMELINE_TWINS) {
    const nightDiff = Math.abs(twin.nightOwlScore - nightOwlFactor);
    const replyDiff = Math.abs(twin.replyRatioTarget - replyRatio);
    const topicOverlap = twin.topics.filter((tp) => topKeywords.includes(tp)).length;
    const score = 100 - nightDiff * 0.45 - replyDiff * 0.35 + topicOverlap * 12;
    if (score > bestScore) {
      bestScore = score;
      bestTwin = twin;
    }
  }
  const compatibility = Math.max(76, Math.min(98, Math.round(bestScore)));
  const sharedTraits = [
    nightOwlFactor >= 30 ? "Late-night posting energy" : "Daylight timeline rhythm",
    replyRatio >= 50 ? "High reply-guy engagement" : "Original broadcast focus",
    topKeywords[0] ? `Shared orbit around #${topKeywords[0]}` : "Balanced timeline cadence",
  ];

  // Archetype
  let archetype: ArchetypeResult;
  if (nightOwlFactor >= 35 && replyRatio >= 55) {
    archetype = {
      title: "The 2 AM Reply Sniper",
      subtitle: "Unmatched nocturnal precision",
      rarity: "LEGENDARY",
      badgeColor: "#00E5FF",
      description: "You own the graveyard shift. While others sleep, you're dropping surgical replies.",
    };
  } else if (originalRatio >= 55 && totalPosts >= 40) {
    archetype = {
      title: "The Main Character",
      subtitle: "Pure broadcast energy",
      rarity: "LEGENDARY",
      badgeColor: "#FF2E93",
      description: "You don't just scroll the timeline—you are the timeline. High-signal original posts.",
    };
  } else if (topKeywords.some((k) => ["ai", "code", "build", "ship", "tech", "design"].includes(k))) {
    archetype = {
      title: "The Build-in-Public Grinder",
      subtitle: "Shipping at warp speed",
      rarity: "ULTRA RARE",
      badgeColor: "#1ED760",
      description: "Turning caffeine into commits and sharing every milestone with the feed.",
    };
  } else {
    archetype = {
      title: "The Timeline Alchemist",
      subtitle: "Curator of elite vibes",
      rarity: "RARE",
      badgeColor: "#8A2BE2",
      description: "Effortlessly blending sharp commentary, niche references, and immaculate timing.",
    };
  }

  return {
    yearLabel,
    isFallbackAllTime,
    username,
    totalPosts,
    totalWords,
    novelComparison: getNovelComparison(totalWords),
    totalLikesEarned,
    totalRetweetsEarned,
    totalLikesGiven: likesGivenCount,
    replyRatio,
    originalRatio,
    quoteRatio,
    peakHour,
    peakHourLabel: formatHourLabel(peakHour),
    chronotype: getChronotype(peakHour),
    hourlyDistribution,
    busiestDay: {
      date: busiestDate,
      count: busiestCount,
    },
    longestStreakDays,
    bangerTweet,
    calculatedPosterAge,
    posterAgeBreakdown: {
      slangScore: Math.round(slangRate * 100),
      emojiDensity: Number(emojiDensity.toFixed(1)),
      nightOwlFactor,
      verdict: ageVerdict,
    },
    topKeywords,
    timelineTwin: {
      twin: bestTwin,
      compatibility,
      sharedTraits,
    },
    archetype,
  };
}
