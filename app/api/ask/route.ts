import { NextRequest, NextResponse } from "next/server";
import { buildAskBody, generate } from "@/lib/gemini";
import { sanitize } from "@/lib/result";

export const runtime = "nodejs";
export const maxDuration = 30;

const hits = new Map<string, { n: number; t: number }>();
const LIMIT = 20, WINDOW = 10 * 60 * 1000;
function limited(ip: string) {
  const now = Date.now(), h = hits.get(ip);
  if (!h || now - h.t > WINDOW) { hits.set(ip, { n: 1, t: now }); return false; }
  return ++h.n > LIMIT;
}
const err = (m: string, s: number) => NextResponse.json({ error: m }, { status: s });

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return err("الخدمة غير مفعّلة حالياً. تقدر تستخدم مفتاحك الخاص من الإعدادات.", 500);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) return err("عدد الطلبات كبير، جرّب بعد دقائق.", 429);
  let b: any;
  try { b = await req.json(); } catch { return err("طلب غير صالح.", 400); }
  const question = typeof b?.question === "string" ? b.question.trim() : "";
  if (!question) return err("اكتب سؤالك.", 400);
  let r;
  try { r = sanitize(b?.ctx?.r); } catch { return err("بيانات الملخص غير صالحة.", 400); }
  const history = Array.isArray(b?.history) ? b.history.slice(-6).map((h: any) => ({ role: h?.role === "user" ? "user" : "ai", text: String(h?.text ?? "").slice(0, 1000) })) : [];
  const out = await generate(buildAskBody(question, { title: String(b?.ctx?.title ?? "").slice(0, 200), r }, history), key, process.env.GEMINI_MODEL);
  if (!out.ok) return err(out.message, 502);
  return NextResponse.json({ answer: out.text.trim() });
}
