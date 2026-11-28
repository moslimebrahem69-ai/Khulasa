"use client";
import { useEffect, useRef, useState } from "react";
import { useApp, type Item } from "@/lib/store";
import { fmtTime, watchUrl } from "@/lib/utils";
import { toMarkdown } from "@/lib/md";
import { askVideo } from "@/lib/client";
import { toast } from "@/lib/toast";
import Icon from "./Icon";

type Tab = "summary" | "chapters" | "points" | "quiz" | "ask";
const SUGGEST = ["اشرح أهم فكرة بتبسيط", "إيه الخطوات العملية اللي أعملها؟", "مين المستفيد من الفيديو ده؟"];

function Quiz({ q, a }: { q: string; a: string }) {
  const [show, setShow] = useState(false);
  return (
    <li className="card p-4">
      <p className="font-bold leading-relaxed">{q}</p>
      {show ? <p className="mt-3 bg-mist rounded-xl p-3 leading-relaxed">{a}</p>
        : <button className="btn btn-line mt-3 !py-2 text-sm" onClick={() => setShow(true)}>اعرض الإجابة</button>}
    </li>
  );
}

export default function ResultView({ item }: { item: Item }) {
  const r = item.result;
  const key = useApp((s) => s.prefs.userKey);
  const removeItem = useApp((s) => s.removeItem);
  const [tab, setTab] = useState<Tab>("summary");
  const [speaking, setSpeaking] = useState(false);
  const [msgs, setMsgs] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [q, setQ] = useState("");
  const [asking, setAsking] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => () => { try { window.speechSynthesis?.cancel(); } catch {} }, []);

  const tabs: [Tab, string][] = [["summary", "الملخص"]];
  if (r.chapters.length) tabs.push(["chapters", "الفصول"]);
  if (r.keyPoints.length || r.actionItems.length) tabs.push(["points", "النقاط"]);
  if (r.quiz.length) tabs.push(["quiz", "اختبر نفسك"]);
  tabs.push(["ask", "اسأل"]);

  const seek = (sec: number) => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    const send = (func: string, args: unknown[]) => w.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    send("seekTo", [sec, true]); send("playVideo", []);
    frame.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const copy = async () => { try { await navigator.clipboard.writeText(toMarkdown(item)); toast("اتنسخ الملخص"); } catch { toast("تعذّر النسخ"); } };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toMarkdown(item)], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${(item.title || "khulasa").replace(/[^\w\u0600-\u06FF ]+/g, "").trim().slice(0, 50) || "khulasa"}.md`; a.click(); URL.revokeObjectURL(url);
  };
  const share = async () => {
    const text = `${item.title}\n\n${r.tldr}${item.videoId ? `\n\n${watchUrl(item.videoId)}` : ""}`;
    try { if (navigator.share) await navigator.share({ title: item.title, text }); else { await navigator.clipboard.writeText(text); toast("اتنسخ نص المشاركة"); } } catch {}
  };
  const speak = () => {
    const ss = window.speechSynthesis;
    if (!ss) return toast("المتصفح مش بيدعم القراءة الصوتية");
    if (speaking) { ss.cancel(); setSpeaking(false); return; }
    const text = `${r.tldr}. ${r.keyPoints.join(". ")}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = /[\u0600-\u06FF]/.test(text) ? "ar-EG" : "en-US";
    u.onend = () => setSpeaking(false);
    ss.cancel(); ss.speak(u); setSpeaking(true);
  };
  const ask = async (question: string) => {
    if (!question.trim() || asking) return;
    const history = msgs;
    setMsgs([...msgs, { role: "user", text: question }]); setQ(""); setAsking(true);
    try {
      const answer = await askVideo(question, { title: item.title, r }, history, key || undefined);
      setMsgs((m) => [...m, { role: "ai", text: answer }]);
    } catch (e: any) { setMsgs((m) => [...m, { role: "ai", text: e?.message || "حدث خطأ، جرّب تاني." }]); }
    finally { setAsking(false); }
  };

  const Btn = ({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) => (
    <button onClick={onClick} className="btn btn-line !py-2 !px-3 text-sm shrink-0"><Icon name={icon} size={17} />{label}</button>
  );

  return (
    <>
      <div className="md:grid md:grid-cols-[380px_1fr] md:gap-8 items-start print:hidden">
        <aside className="md:sticky md:top-6 space-y-4">
          {item.videoId ? (
            <div className="rounded-2xl overflow-hidden bg-ink aspect-video">
              <iframe ref={frame} className="w-full h-full" title="مشغّل الفيديو" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
                src={`https://www.youtube-nocookie.com/embed/${item.videoId}?enablejsapi=1&rel=0&playsinline=1&origin=${encodeURIComponent(typeof window !== "undefined" ? window.location.origin : "")}`} />
            </div>
          ) : null}
          <div>
            <h1 className="font-display font-bold text-2xl leading-snug">{item.title}</h1>
            {item.channel && <p className="text-muted mt-1">{item.channel}</p>}
            {item.videoId && <a href={watchUrl(item.videoId)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-coral mt-2"><Icon name="link" size={16} />افتح على يوتيوب</a>}
          </div>
          <div className="scroll-x flex gap-2 pb-1">
            <Btn icon="copy" label="نسخ" onClick={copy} /><Btn icon="download" label="تحميل" onClick={download} />
            <Btn icon="print" label="PDF" onClick={() => window.print()} /><Btn icon="share" label="مشاركة" onClick={share} />
            <Btn icon="speaker" label={speaking ? "إيقاف" : "استمع"} onClick={speak} />
          </div>
        </aside>

        <section className="mt-5 md:mt-0 min-w-0">
          <div className="sticky top-0 z-20 bg-mist/95 backdrop-blur -mx-4 px-4 md:mx-0 md:px-0 py-2" role="tablist">
            <div className="scroll-x flex gap-2">
              {tabs.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} aria-pressed={tab === id} className="chip shrink-0" onClick={() => setTab(id)}>{label}</button>)}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {tab === "summary" && (
              <>
                <div className="card p-5">
                  <p className="text-xs font-bold text-coral mb-2">الخلاصة</p>
                  <p className="read text-xl"><span className="marker">{r.tldr}</span></p>
                </div>
                <div className="card p-5">
                  <p className="text-xs font-bold text-coral mb-2">الملخص</p>
                  {r.summary.split(/\n+/).map((p, i) => <p key={i} className="read mb-3 last:mb-0">{p}</p>)}
                </div>
                {r.audience && <p className="card p-4 text-sm"><b>مين يستفيد: </b>{r.audience}</p>}
                {r.keywords.length > 0 && <div className="flex flex-wrap gap-2">{r.keywords.map((k) => <span key={k} className="chip">#{k.replace(/\s+/g, "_")}</span>)}</div>}
                {r.caveats && <p className="bg-marker/30 border border-marker rounded-xl p-3 text-sm"><b>ملاحظة على الدقة: </b>{r.caveats}</p>}
              </>
            )}

            {tab === "chapters" && (
              <ol className="space-y-3">
                {r.chapters.map((c, i) => (
                  <li key={i} className="card p-4 flex gap-3">
                    {c.time !== null && item.videoId ? (
                      <button onClick={() => seek(c.time!)} className="shrink-0 h-8 px-2.5 rounded-lg bg-ink text-white text-sm font-bold font-mono self-start" dir="ltr" aria-label={`اذهب إلى ${fmtTime(c.time)}`}>{fmtTime(c.time)}</button>
                    ) : <span className="shrink-0 w-8 h-8 rounded-lg bg-mist grid place-items-center text-sm font-bold">{i + 1}</span>}
                    <div><h3 className="font-bold">{c.title}</h3><p className="text-muted text-sm mt-1 leading-relaxed">{c.summary}</p></div>
                  </li>
                ))}
              </ol>
            )}

            {tab === "points" && (
              <>
                {r.keyPoints.length > 0 && <div className="card p-5"><h2 className="font-display font-bold text-lg mb-3">أهم النقاط</h2>
                  <ul className="space-y-3">{r.keyPoints.map((k, i) => <li key={i} className="flex gap-3"><span className="w-6 h-6 rounded-full bg-marker text-ink text-xs font-bold grid place-items-center shrink-0 mt-1">{i + 1}</span><p className="read !text-base !leading-loose">{k}</p></li>)}</ul></div>}
                {r.actionItems.length > 0 && <div className="card p-5"><h2 className="font-display font-bold text-lg mb-3">خطوات عملية</h2>
                  <ul className="space-y-2">{r.actionItems.map((k, i) => <li key={i} className="flex gap-3 items-start"><span className="w-5 h-5 rounded border-2 border-ink shrink-0 mt-1.5" /><p className="leading-relaxed">{k}</p></li>)}</ul></div>}
              </>
            )}

            {tab === "quiz" && <ul className="space-y-3">{r.quiz.map((x, i) => <Quiz key={i} q={x.q} a={x.a} />)}</ul>}

            {tab === "ask" && (
              <div className="card p-4">
                <p className="text-sm text-muted mb-3">اسأل عن محتوى الفيديو. الإجابات من الملخص بس، ولو المعلومة مش فيه هيقولك.</p>
                {msgs.length === 0 && <div className="flex flex-wrap gap-2 mb-3">{SUGGEST.map((s) => <button key={s} className="chip" onClick={() => ask(s)}>{s}</button>)}</div>}
                <ul className="space-y-3">
                  {msgs.map((m, i) => <li key={i} className={`rounded-2xl p-3 leading-relaxed whitespace-pre-line ${m.role === "user" ? "bg-ink text-white me-8" : "bg-mist ms-8"}`}>{m.text}</li>)}
                  {asking && <li className="ms-8 rounded-2xl p-3 bg-mist text-muted">بنفكر...</li>}
                </ul>
                <form className="flex gap-2 mt-4" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
                  <input className="input" placeholder="اكتب سؤالك..." value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} aria-label="السؤال" />
                  <button className="btn btn-coral shrink-0" disabled={asking} aria-label="إرسال"><Icon name="send" size={18} /></button>
                </form>
              </div>
            )}
          </div>

          <p className="text-xs text-muted mt-6 leading-relaxed">الملخص مولّد بالذكاء الاصطناعي وقد يحتوي على أخطاء، فراجع المعلومات المهمة في الفيديو نفسه.</p>
          <button className="btn btn-line !py-2 text-sm mt-3 text-coral" onClick={() => { if (confirm("تحذف الملخص ده من مكتبتك؟")) { removeItem(item.id); history.back(); } }}><Icon name="trash" size={16} />حذف من المكتبة</button>
        </section>
      </div>

      <div className="print-only read" dir="rtl">
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800 }}>{item.title}</h1>
        {item.channel && <p>{item.channel}</p>}
        {item.videoId && <p dir="ltr">{watchUrl(item.videoId)}</p>}
        <h2 style={{ fontWeight: 800, marginTop: 12 }}>الخلاصة</h2><p>{r.tldr}</p>
        <h2 style={{ fontWeight: 800, marginTop: 12 }}>الملخص</h2>{r.summary.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
        {r.chapters.length > 0 && <><h2 style={{ fontWeight: 800, marginTop: 12 }}>الفصول</h2><ul>{r.chapters.map((c, i) => <li key={i}>{c.time !== null ? `[${fmtTime(c.time)}] ` : ""}<b>{c.title}</b>: {c.summary}</li>)}</ul></>}
        {r.keyPoints.length > 0 && <><h2 style={{ fontWeight: 800, marginTop: 12 }}>أهم النقاط</h2><ul>{r.keyPoints.map((k, i) => <li key={i}>{k}</li>)}</ul></>}
        {r.actionItems.length > 0 && <><h2 style={{ fontWeight: 800, marginTop: 12 }}>خطوات عملية</h2><ul>{r.actionItems.map((k, i) => <li key={i}>{k}</li>)}</ul></>}
        {r.quiz.length > 0 && <><h2 style={{ fontWeight: 800, marginTop: 12 }}>اختبر نفسك</h2><ol>{r.quiz.map((x, i) => <li key={i}>{x.q}<br /><i>{x.a}</i></li>)}</ol></>}
        <p style={{ fontSize: "0.8rem", marginTop: 16 }}>ملخص مولّد بالذكاء الاصطناعي عبر خلاصة، وقد يحتوي على أخطاء.</p>
      </div>
    </>
  );
}
