import type { Item } from "./store";
import { fmtTime, watchUrl } from "./utils";

export function toMarkdown(it: Item) {
  const r = it.result, L: string[] = [`# ${it.title || "ملخص فيديو"}`];
  if (it.channel) L.push(`**القناة:** ${it.channel}`);
  if (it.videoId) L.push(`**الرابط:** ${watchUrl(it.videoId)}`);
  L.push("", "## الخلاصة", r.tldr, "", "## الملخص", r.summary);
  if (r.chapters.length) L.push("", "## الفصول", ...r.chapters.map((c) => `- ${c.time !== null ? `**${fmtTime(c.time)}** ` : ""}${c.title}: ${c.summary}`));
  if (r.keyPoints.length) L.push("", "## أهم النقاط", ...r.keyPoints.map((k) => `- ${k}`));
  if (r.actionItems.length) L.push("", "## خطوات عملية", ...r.actionItems.map((k) => `- ${k}`));
  if (r.quiz.length) L.push("", "## اختبر نفسك", ...r.quiz.flatMap((q, i) => [`${i + 1}. ${q.q}`, `   - ${q.a}`]));
  if (r.caveats) L.push("", `> ملاحظة: ${r.caveats}`);
  L.push("", "_ملخص مولّد بالذكاء الاصطناعي عبر خلاصة، وقد يحتوي على أخطاء._");
  return L.join("\n");
}
