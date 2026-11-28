import { NextRequest, NextResponse } from "next/server";
import { buildBody, generate } from "@/lib/gemini";
import { parseJson, sanitize } from "@/lib/result";
import { watchUrl } from "@/lib/utils";

export const runtime = "nodejs";
export const maxDuration = 60;

const hits = new Map<string, { n: number; t: number }>();
const LIMIT = 8, WINDOW = 10 * 60 * 1000;
function limited(ip: string) {
  const now = Date.now(), h = hits.get(ip);
  if (!h || now - h.t > WINDOW) { hits.set(ip, { n: 1, t: now }); return false; }
  return ++h.n > LIMIT;
}
const err = (m: string, s: number) => NextResponse.json({ error: m }, { status: s });

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return err("الخدمة غير مفعّلة حالياً (مفتاح الذكاء الاصطناعي غير مضبوط على السيرفر). تقدر تستخدم مفتاحك الخاص من الإعدادات.", 500);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) return err("عدد الطلبات كبير، جرّب بعد دقائق أو استخدم مفتاحك الخاص من الإعدادات.", 429);

  let b: any;
  try { b = await req.json(); } catch { return err("طلب غير صالح.", 400); }
  const transcript = typeof b?.transcript === "string" ? b.transcript.trim() : "";
  const videoId = typeof b?.videoId === "string" && /^[\w-]{11}$/.test(b.videoId) ? b.videoId : null;
  if (!transcript && !videoId) return err("ألصق رابط يوتيوب صحيح أو نص الفيديو.", 400);
  if (transcript && transcript.length < 200) return err("النص قصير جداً، ألصق نص الفيديو كامل.", 400);
  const mode = ["smart", "study", "brief"].includes(b?.mode) ? b.mode : "smart";
  const length = ["short", "medium", "long"].includes(b?.length) ? b.length : "medium";
  const lang = ["ar", "en", "same"].includes(b?.lang) ? b.lang : "ar";

  const out = await generate(buildBody({ videoUrl: transcript ? undefined : watchUrl(videoId!), transcript: transcript || undefined, mode, length, lang }), key, process.env.GEMINI_MODEL);
  if (!out.ok) return err(out.message, 502);
  try { return NextResponse.json({ result: sanitize(parseJson(out.text)) }); }
  catch (e: any) { return err(e?.message || "تعذّر قراءة رد الذكاء الاصطناعي.", 502); }
}
