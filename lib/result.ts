import { parseTime } from "./utils";

export type Chapter = { time: number | null; title: string; summary: string };
export type Result = {
  tldr: string; summary: string; chapters: Chapter[]; keyPoints: string[]; actionItems: string[];
  quiz: { q: string; a: string }[]; keywords: string[]; audience: string; caveats: string;
};

export function parseJson(text: string): any {
  try { return JSON.parse(text); } catch {}
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(text.slice(a, b + 1)); } catch {} }
  throw new Error("رد الذكاء الاصطناعي غير مفهوم، جرّب مرة أخرى.");
}

export function sanitize(raw: any): Result {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const arr = (v: unknown, n = 12) => (Array.isArray(v) ? v.map(s).filter(Boolean).slice(0, n) : []);
  const chapters: Chapter[] = Array.isArray(raw?.chapters)
    ? raw.chapters.slice(0, 40).map((c: any) => ({ time: parseTime(s(c?.time)), title: s(c?.title), summary: s(c?.summary) })).filter((c: Chapter) => c.title)
    : [];
  const quiz = Array.isArray(raw?.quiz) ? raw.quiz.slice(0, 10).map((x: any) => ({ q: s(x?.q), a: s(x?.a) })).filter((x: any) => x.q && x.a) : [];
  const r: Result = {
    tldr: s(raw?.tldr), summary: s(raw?.summary), chapters, keyPoints: arr(raw?.keyPoints, 15), actionItems: arr(raw?.actionItems, 10),
    quiz, keywords: arr(raw?.keywords, 10), audience: s(raw?.audience), caveats: s(raw?.caveats),
  };
  if (!r.tldr && !r.summary) throw new Error("ما قدرناش نطلّع ملخص من الفيديو ده. جرّب لصق النص بدل الرابط.");
  return r;
}
