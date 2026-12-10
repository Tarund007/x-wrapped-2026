# X Wrapped 2026

> **Your year on the timeline, decoded into 7 interactive stories.**  
> Built with a Spotify Wrapped 2026 aesthetic—ultra-high-contrast `#050505` dark mode, animated SVG topographic contours, thermal data receipts, and Web Audio UI sound effects.

---

## ✨ Features

- **Instant `@username` Lookup**: Enter any public X handle to fetch and analyze up to ~300 recent 2026 posts via `/api/wrapped` with server-side pagination and 1-hour caching.
- **100% Client-Side `.zip` Archive Parser**: Drop your full X Archive `.zip` (or standalone `tweets.js`, `note-tweet.js`, `like.js`)—parsed entirely in-browser with `jszip`. Your data never leaves your device.
- **Sample 2026 Profile**: Preview the full 7-slide experience immediately with a built-in mock dataset.
- **7 Interactive Wrapped Slides**:
  1. **Intro Terrain** — Total 2026 posts, words written (compared to a classic novel), and likes earned.
  2. **Your X Receipts** — Thermal receipt telemetry with Reply Guy Ratio, Peak Doomscroll Hour, 24-hour activity heatmap, busiest day, and longest streak.
  3. **Your Banger of 2026** — Glassmorphic card showcasing your #1 authored post.
  4. **Guess Your X Age** — Interactive quiz revealing your calculated Poster Age based on slang, emojis, and posting hours.
  5. **Your Timeline Twin** — Matches your posting rhythm and top topics against 20 global personas.
  6. **Collectible Poster Card** — 3D tilt-on-hover holographic card with your Archetype, rarity tier, and top 3 topics.
  7. **Shareable Summary Poster** — 2x retina PNG download (`html-to-image`) and two-tier **Share on X** (native mobile file share / desktop clipboard copy + tweet intent).
- **Real-Time Global Counter**: Live `X profiles wrapped in 2026` counter powered by Upstash Redis REST API (`/api/stats`).

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS + `Syne`, `Inter`, and `JetBrains Mono`
- **Motion & Icons**: Framer Motion, Lucide React
- **Client-Side Parsing & Export**: `jszip`, `html-to-image`, Web Audio API

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/Tarund007/x-wrapped-2026.git
cd x-wrapped-2026
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your keys (both are optional—`.zip` upload and the sample profile work without any keys):

```env
# Optional: Required for instant @username lookup via twitterapi.io
TWITTER_API_IO_KEY=your_twitterapi_io_key_here

# Optional: Upstash Redis REST API for real-time global counter
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token_here
```

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ▲ Deploy on Vercel

1. Import `Tarund007/x-wrapped-2026` in [Vercel](https://vercel.com/new).
2. Add `TWITTER_API_IO_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` under **Project Settings → Environment Variables**.
3. Deploy.
