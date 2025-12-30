import { redis } from "@/lib/redis";

export async function GET(request, { params }) {
  const { id } = await params;
  console.log(id);

  const paste = await redis.get(`paste:${id}`);
  console.log(paste);
  const key = `paste:${id}`;

  if (!paste) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  //   const paste = JSON.parse(pasteString);

  if (paste.expires_at && Date.now() > paste.expires_at) {
    await redis.del(key);
    return Response.json({ error: "Expired" }, { status: 410 });
  }

  if (paste.remaining_views !== null) {
    paste.remaining_views -= 1;

    if (paste.remaining_views <= 0) {
      await redis.del(key); // ✅ delete immediately
    } else {
      await redis.set(key, JSON.stringify(paste)); // update views
    }
  }

  return Response.json({
    content: paste.content,
    remaining_views: paste.remaining_views,
    expires_at: paste.expires_at
      ? new Date(paste.expires_at).toISOString()
      : null,
  });
}
