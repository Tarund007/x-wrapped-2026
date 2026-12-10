import { NextResponse } from "next/server";

const REDIS_KEY = "x_wrapped_profiles";

export async function GET() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) {
    return NextResponse.json(
      { count: 0, unconfigured: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const res = await fetch(`${url}/get/${REDIS_KEY}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { count: 0, unconfigured: true },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const data = (await res.json()) as { result?: string | number | null };
    return NextResponse.json(
      { count: Number(data.result || 0) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Error in GET /api/stats:", err);
    return NextResponse.json(
      { count: 0, unconfigured: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) {
    return NextResponse.json(
      { count: 0, unconfigured: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const res = await fetch(`${url}/incr/${REDIS_KEY}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { count: 0, unconfigured: true },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const data = (await res.json()) as { result?: string | number | null };
    return NextResponse.json(
      { count: Number(data.result || 1) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Error in POST /api/stats:", err);
    return NextResponse.json(
      { count: 0, unconfigured: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
