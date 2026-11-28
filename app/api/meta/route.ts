import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!/^[\w-]{11}$/.test(id)) return NextResponse.json({ title: "", channel: "" }, { status: 400 });
  try {
    const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}&format=json`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return NextResponse.json({ title: "", channel: "" });
    const d = await r.json();
    return NextResponse.json({ title: String(d.title ?? ""), channel: String(d.author_name ?? "") });
  } catch {
    return NextResponse.json({ title: "", channel: "" });
  }
}
