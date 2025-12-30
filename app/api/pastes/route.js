import { redis } from "@/lib/redis";
import { nowMs } from "@/lib/time";
import { randomUUID } from "crypto";

export async function POST(req) {
  let body;
//   const ttl_seconds = 60 * 10; // 10 min
//   const max_views = 1;

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { content,ttl_seconds,max_views } = body;

  // ---------- Validation ----------
  if (typeof content !== "string" || content.trim().length === 0) {
    return Response.json(
      { error: "content must be a non-empty string" },
      { status: 400 }
    );
  }

  if (
    ttl_seconds !== undefined &&
    (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
  ) {
    return Response.json(
      { error: "ttl_seconds must be an integer ≥ 1" },
      { status: 400 }
    );
  }

  if (
    max_views !== undefined &&
    (!Number.isInteger(max_views) || max_views < 1)
  ) {
    return Response.json(
      { error: "max_views must be an integer ≥ 1" },
      { status: 400 }
    );
  }

  // ---------- Create Paste ----------
  const id = randomUUID();
  const key = `paste:${id}`;

  const now = nowMs(req.headers);

  const expires_at = ttl_seconds ? now + ttl_seconds * 1000 : null;

  const paste = {
    content,
    expires_at,
    remaining_views: max_views !== undefined ? max_views : null,
  };

  try {
    await redis.set(key, paste, {
      ex: ttl_seconds, // Redis auto-delete after 1 day
    });
  } catch {
    return Response.json({ error: "Failed to persist paste" }, { status: 500 });
  }

  // ---------- Response ----------
  const baseUrl = req.headers.get("x-forwarded-host")
    ? `${req.headers.get("x-forwarded-proto") || "https"}://${req.headers.get(
        "x-forwarded-host"
      )}`
    : "";

  return Response.json(
    {
      id,
      url: `${baseUrl}/p/${id}`,
    },
    { status: 201 }
  );
}
