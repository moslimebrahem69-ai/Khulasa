import type { Mode, Len, Lang } from "./brand";
import type { Result } from "./result";

export const SYSTEM = `أنت محلل محتوى فيديو محترف. مهمتك تلخيص الفيديو بدقة وأمانة.
القواعد:
- اعتمد فقط على ما قيل أو عُرض في الفيديو (أو النص المرفق). ممنوع إضافة معلومات من خارجه أو التخمين.
- لو الصوت غير واضح أو الفيديو بلا كلام (موسيقى فقط)، اذكر ذلك في caveats ولا تختلق محتوى.
- حقل time في الفصول بصيغة MM:SS أو H:MM:SS وتكون حقيقية من الفيديو. لو غير متأكد أو النص بلا أوقات اتركه نصاً فارغاً.
- الأسماء والأرقام والمصطلحات الفنية تُنقل كما وردت.
- اكتب بلغة واضحة ومباشرة بدون مبالغة تسويقية.`;

const str = { type: "STRING" };
export const SCHEMA = {
  type: "OBJECT",
  properties: {
    tldr: str, summary: str,
    chapters: { type: "ARRAY", items: { type: "OBJECT", properties: { time: str, title: str, summary: str }, required: ["time", "title", "summary"] } },
    keyPoints: { type: "ARRAY", items: str }, actionItems: { type: "ARRAY", items: str },
    quiz: { type: "ARRAY", items: { type: "OBJECT", properties: { q: str, a: str }, required: ["q", "a"] } },
    keywords: { type: "ARRAY", items: str }, audience: str, caveats: str,
  },
  required: ["tldr", "summary", "chapters", "keyPoints", "actionItems", "quiz", "keywords", "audience", "caveats"],
};

export type Opts = { videoUrl?: string; transcript?: string; mode: Mode; length: Len; lang: Lang };

export function buildBody(o: Opts) {
  const style = o.mode === "study"
    ? "اكتب كملاحظات مذاكرة: ركّز على المفاهيم والتعريفات والأمثلة، واجعل actionItems مراجعة/تطبيق عملي، واكتب 6 أسئلة اختبار (quiz) بإجابات."
    : o.mode === "brief"
    ? "اختصار شديد: tldr جملتان، وsummary فقرة قصيرة، وkeyPoints خمس نقاط كحد أقصى، واترك chapters وactionItems وquiz مصفوفات فارغة."
    : "ملخص متكامل متوازن، مع 4 أسئلة اختبار (quiz) بإجابات.";
  const len = { short: "summary حوالي 120 كلمة، و3 إلى 5 فصول", medium: "summary حوالي 250 كلمة، و5 إلى 8 فصول", long: "summary حوالي 500 كلمة (فقرات)، و8 إلى 15 فصلاً" }[o.length];
  const lang = o.lang === "ar" ? "اكتب كل المخرجات بالعربية الفصحى المبسطة." : o.lang === "en" ? "Write all output in English." : "اكتب المخرجات بنفس لغة الفيديو.";
  const task = `${style}\nالطول: ${len}.\n${lang}\ntldr: ملخص في جملتين إلى ثلاث. audience: لمن يفيد هذا الفيديو في جملة. caveats: أي ملاحظة على دقة التلخيص (أو نص فارغ).`;
  const parts: any[] = [];
  if (o.videoUrl) parts.push({ fileData: { fileUri: o.videoUrl } });
  parts.push({ text: o.transcript ? `${task}\n\nهذا نص الفيديو (قد يحتوي على أوقات):\n${o.transcript.slice(0, 120000)}` : task });
  return {
    systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: "user", parts }],
    generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA, ...(o.videoUrl ? { mediaResolution: "MEDIA_RESOLUTION_LOW" } : {}) },
  };
}

export type AskCtx = { title: string; r: Result };
export function buildAskBody(question: string, ctx: AskCtx, history: { role: string; text: string }[]) {
  const { r } = ctx;
  const context = [
    `عنوان الفيديو: ${ctx.title}`, `الخلاصة: ${r.tldr}`, `الملخص: ${r.summary}`,
    r.chapters.length ? `الفصول:\n${r.chapters.map((c) => `- ${c.title}: ${c.summary}`).join("\n")}` : "",
    r.keyPoints.length ? `النقاط:\n${r.keyPoints.map((k) => `- ${k}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n").slice(0, 30000);
  const hist = history.slice(-6).map((h) => `${h.role === "user" ? "السائل" : "المساعد"}: ${h.text}`).join("\n");
  return {
    systemInstruction: { parts: [{ text: "أنت مساعد يجيب عن أسئلة حول فيديو اعتماداً على ملخصه فقط. لو الإجابة غير موجودة في الملخص قل بوضوح: \"ده مش مذكور في الملخص\" ولا تخمّن. أجب باختصار وبنفس لغة السؤال." }] },
    contents: [{ role: "user", parts: [{ text: `${context}\n\n${hist ? `المحادثة السابقة:\n${hist}\n\n` : ""}السؤال: ${question.slice(0, 500)}` }] }],
  };
}

export const MODELS = (primary?: string) => Array.from(new Set([primary || "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]));

export function explain(status: number, text: string) {
  if (/API key/i.test(text) || status === 401 || status === 403) return "مفتاح الـ API غير صالح أو غير مصرّح له.";
  if (status === 400) return "الفيديو مش متاح للتحليل (ممكن يكون خاص أو مقيّد بالعمر أو بث مباشر أو طويل جداً). جرّب لصق نص الفيديو بدل الرابط.";
  if (status === 404) return "الموديلات المضبوطة غير متاحة، غيّر GEMINI_MODEL.";
  if (status === 429) return "الحد المجاني خلص مؤقتاً أو الفيديو طويل على الحد. جرّب بعد دقيقة، أو الصق نص الفيديو، أو استخدم مفتاحك الخاص من الإعدادات.";
  if (status === 503) return "خدمة الذكاء الاصطناعي مشغولة، جرّب بعد دقيقة.";
  return "تعذّر تنفيذ الطلب الآن، جرّب مرة أخرى.";
}

export type Gen = { ok: true; text: string } | { ok: false; status: number; message: string };

export async function generate(body: any, key: string, primary?: string): Promise<Gen> {
  let last = 0, lastText = "";
  const models = MODELS(primary);
  outer: for (let m = 0; m < models.length; m++) {
    let b = body;
    for (let attempt = 0; attempt < (m === 0 ? 3 : 1); attempt++) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${models[m]}:generateContent`, {
          method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(b),
        });
        if (r.ok) {
          const d = await r.json();
          const text = (d?.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text ?? "").join("");
          if (text) return { ok: true, text };
          last = 502; lastText = "empty";
        } else {
          last = r.status; lastText = (await r.text()).slice(0, 300);
          console.error("Gemini error", models[m], last, lastText);
          if (last === 401 || last === 403 || /API key/i.test(lastText)) break outer;
          if (last === 400 && b.generationConfig?.mediaResolution) { b = { ...b, generationConfig: { ...b.generationConfig, mediaResolution: undefined } }; continue; }
          if (last !== 429 && last < 500) break;
        }
      } catch (e) { console.error("Gemini fetch failed", models[m], e); }
      await new Promise((res) => setTimeout(res, 800 * (attempt + 1)));
    }
  }
  return { ok: false, status: last, message: `${explain(last, lastText)}${last ? ` (رمز ${last})` : ""}` };
}
