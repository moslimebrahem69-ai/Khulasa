import { buildAskBody, buildBody, generate, type AskCtx } from "./gemini";
import { parseJson, sanitize, type Result } from "./result";
import { watchUrl } from "./utils";
import type { Mode, Len, Lang } from "./brand";

export async function fetchMeta(id: string): Promise<{ title: string; channel: string }> {
  try { const r = await fetch(`/api/meta?id=${id}`); if (r.ok) return await r.json(); } catch {}
  return { title: "", channel: "" };
}

export async function runSummary(p: { videoId: string | null; transcript?: string; mode: Mode; length: Len; lang: Lang; key?: string }): Promise<Result> {
  if (p.key) {
    const out = await generate(buildBody({ videoUrl: p.transcript ? undefined : watchUrl(p.videoId!), transcript: p.transcript, mode: p.mode, length: p.length, lang: p.lang }), p.key);
    if (!out.ok) throw new Error(out.message);
    return sanitize(parseJson(out.text));
  }
  const r = await fetch("/api/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "حدث خطأ، جرّب تاني.");
  return d.result;
}

export async function askVideo(question: string, ctx: AskCtx, history: { role: string; text: string }[], key?: string): Promise<string> {
  if (key) {
    const out = await generate(buildAskBody(question, ctx, history), key);
    if (!out.ok) throw new Error(out.message);
    return out.text.trim();
  }
  const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, ctx, history }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "حدث خطأ، جرّب تاني.");
  return d.answer;
}
