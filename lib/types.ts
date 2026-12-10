export interface ParsedTweet {
  id: string;
  text: string;
  createdAt: Date;
  favoriteCount: number;
  retweetCount: number;
  replyCount?: number;
  isReply: boolean;
  isRetweet: boolean;
  isQuote: boolean;
  inReplyToScreenName?: string;
}

export interface TimelineTwin {
  id: string;
  city: string;
  country: string;
  handle: string;
  archetype: string;
  bio: string;
  nightOwlScore: number; // 0-100
  replyRatioTarget: number; // 0-100
  topics: string[];
  accentColor: string;
}

export interface ArchetypeResult {
  title: string;
  subtitle: string;
  rarity: "LEGENDARY" | "ULTRA RARE" | "RARE";
  badgeColor: string;
  description: string;
}

export interface WrappedAnalytics {
  yearLabel: string;
  isFallbackAllTime: boolean;
  username: string;
  totalPosts: number;
  totalWords: number;
  novelComparison: {
    title: string;
    ratio: string;
  };
  totalLikesEarned: number;
  totalRetweetsEarned: number;
  totalLikesGiven: number;
  replyRatio: number; // %
  originalRatio: number; // %
  quoteRatio: number; // %
  peakHour: number; // 0-23
  peakHourLabel: string;
  chronotype: string;
  hourlyDistribution: number[]; // length 24
  busiestDay: {
    date: string;
    count: number;
  };
  longestStreakDays: number;
  bangerTweet: ParsedTweet;
  calculatedPosterAge: number;
  posterAgeBreakdown: {
    slangScore: number;
    emojiDensity: number;
    nightOwlFactor: number;
    verdict: string;
  };
  topKeywords: string[];
  timelineTwin: {
    twin: TimelineTwin;
    compatibility: number;
    sharedTraits: string[];
  };
  archetype: ArchetypeResult;
}
