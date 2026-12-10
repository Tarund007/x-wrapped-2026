import { ParsedTweet } from "./types";

const SAMPLE_TEXTS = [
  "Locked in at 2 AM refactoring a perfectly working Next.js app just to shave 12ms off LCP. Worth it? Probably not. Satisfying? 100%.",
  "Hot take: good typography and 60fps micro-interactions will carry a product further than 90% of AI wrappers.",
  "ngl watching everyone discover local-first client-side apps in 2026 is healing my soul fr",
  "Just shipped a new dark mode palette: #050505 void black + electric lime. My eyes have never been happier.",
  "@levelsio honestly the 2 AM ship-it energy is undefeated. Keep building.",
  "Me: I should sleep early tonight.\nAlso me at 1:47 AM: reading a 40-tweet thread on SVG topographic contour math.",
  "Designers who put real effort into sound design on web apps deserve a raise immediately.",
  "lowkey think 2026 is the year we finally stop putting spinners on everything and use optimistic UI.",
  "@shadcn the new component primitives are absurdly clean, zero notes.",
  "Coffee #3 of the day. The codebase is now 40% TypeScript, 60% vibes.",
  "Unpopular opinion: thermal receipt UIs are the peak of data visualization.",
  "Spent 4 hours debugging a CSS z-index issue. Turns out I forgot `overflow-hidden` on the parent. Classic.",
  "If your app doesn't work in a 9:16 mobile container, does it even exist?",
  "realizing my entire personality is just AI, design systems, and late-night espresso.",
  "2026 mood: ship fast, keep it client-side, never touch a backend unless strictly necessary.",
  "vibes are immaculate tonight. Playlist on repeat, terminal open, zero meetings tomorrow.",
  "@vercel zero-config deployments really spoiled us. I refuse to write a Dockerfile ever again.",
  "Just hit a 14-day coding streak and my posture is officially a question mark.",
];

export function generateMock2026Data(): {
  tweets: ParsedTweet[];
  likesGivenCount: number;
  username: string;
} {
  const tweets: ParsedTweet[] = [];
  const baseDate = new Date("2026-01-05T02:00:00Z");

  for (let i = 0; i < 64; i++) {
    const dayOffset = Math.floor(i * 4.5);
    const d = new Date(baseDate.getTime() + dayOffset * 86400000);
    // Bias toward late night hours (23, 0, 1, 2)
    const hours = [1, 2, 2, 23, 0, 14, 19, 2, 1, 22];
    d.setHours(hours[i % hours.length], (i * 17) % 60, 0, 0);

    const text = SAMPLE_TEXTS[i % SAMPLE_TEXTS.length];
    const isReply = text.startsWith("@") || i % 3 === 0;
    const isQuote = !isReply && i % 7 === 0;

    // Make tweet #0 the banger
    const favoriteCount = i === 0 ? 4820 : 12 + ((i * 37) % 240);
    const retweetCount = i === 0 ? 612 : Math.floor(favoriteCount / 8);

    tweets.push({
      id: `mock-2026-${i}`,
      text,
      createdAt: d,
      favoriteCount,
      retweetCount,
      isReply,
      isRetweet: false,
      isQuote,
    });
  }

  return {
    tweets,
    likesGivenCount: 1842,
    username: "design_engineer_26",
  };
}
