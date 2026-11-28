"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { LANGS, LENS, MODES, type Lang, type Len, type Mode } from "@/lib/brand";
import { parseVideoId, uid, watchUrl } from "@/lib/utils";
import { fetchMeta, runSummary } from "@/lib/client";
import Icon from "@/components/Icon";
import VideoCard from "@/components/VideoCard";

function Chips<T extends string>({ label, value, set, opts }: { label: string; value: T; set: (v: T) => void; opts: [T, string][] }) {
  return (
    <div>
      <p className="text-xs font-bold text-muted mb-1.5">{label}</p>
      <div className="flex flex-wrap gap-2">{opts.map(([id, l]) => <button type="button" key={id} aria-pressed={value === id} className="chip" onClick={() => set(id)}>{l}</button>)}</div>
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const { prefs, setPrefs, addItem, items } = useApp();
  const [tab, setTab] = useState<"url" | "text">("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>(prefs.mode);
  const [length, setLength] = useState<Len>(prefs.length);
  const [lang, setLang] = useState<Lang>(prefs.lang);
  const [busy, setBusy] = useState(false);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [busy]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    let videoId: string | null = null;
    if (tab === "url") {
      videoId = parseVideoId(url);
      if (!videoId) return setErr("الرابط ده مش رابط يوتيوب صحيح. انسخه تاني من التطبيق أو المتصفح.");
    } else {
      if (text.trim().length < 200) return setErr("ألصق نص الفيديو كامل (200 حرف على الأقل).");
      if (url.trim()) { videoId = parseVideoId(url); if (!videoId) return setErr("رابط الفيديو غير صحيح، أو سيبه فاضي."); }
    }
    setBusy(true); setSecs(0); setPrefs({ mode, length, lang });
    try {
      const meta = videoId ? await fetchMeta(videoId) : { title: "", channel: "" };
      const result = await runSummary({ videoId, transcript: tab === "text" ? text.trim() : undefined, mode, length, lang, key: prefs.userKey || undefined });
      const id = uid();
      addItem({ id, videoId, url: videoId ? watchUrl(videoId) : "", title: meta.title || result.tldr.slice(0, 70), channel: meta.channel, createdAt: Date.now(), mode, length, lang, source: tab === "url" ? "video" : "text", result });
      router.push(`/v/${id}`);
    } catch (e: any) { setErr(e?.message || "حدث خطأ، جرّب تاني."); }
    finally { setBusy(false); }
  }

  const stage = secs < 8 ? "بنفتح الفيديو ونقراه..." : secs < 25 ? "بنحلل المحتوى ونطلّع الفصول والنقاط..." : "الفيديوهات الطويلة بتاخد وقت، استنى شوية...";

  return (
    <div className="max-w-3xl mx-auto">
      <header className="pt-2 pb-6">
        <h1 className="font-display font-bold text-4xl md:text-5xl leading-tight">من الفيديو <span className="marker">للخلاصة</span></h1>
        <p className="text-muted mt-3 text-lg leading-relaxed">الصق رابط أي فيديو يوتيوب واحصل على خلاصة وفصول بأوقات تضغط عليها وتروح للمقطع، وأهم النقاط وأسئلة تختبر بيها نفسك.</p>
      </header>

      <form onSubmit={submit} className="card p-4 md:p-6 space-y-5">
        <div className="grid grid-cols-2 gap-1 bg-mist rounded-xl p-1" role="tablist">
          {([["url", "رابط يوتيوب"], ["text", "نص الفيديو"]] as const).map(([id, l]) => (
            <button type="button" key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`py-2 rounded-lg font-bold text-sm ${tab === id ? "bg-ink text-white" : "text-muted"}`}>{l}</button>
          ))}
        </div>

        {tab === "text" && (
          <label className="block">
            <span className="block text-sm font-bold mb-1.5">ألصق نص الفيديو (Transcript)</span>
            <textarea className="input min-h-40 leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} placeholder="الصق هنا نص الفيديو كامل..." maxLength={120000} />
            <span className="text-xs text-muted">{text.length.toLocaleString("en-US")} حرف</span>
          </label>
        )}

        <label className="block">
          <span className="block text-sm font-bold mb-1.5">{tab === "url" ? "رابط الفيديو" : "رابط الفيديو (اختياري، علشان نعرض العنوان والمشغّل)"}</span>
          <div className="flex gap-2">
            <input className="input" dir="ltr" inputMode="url" placeholder="https://www.youtube.com/watch?v=..." value={url} onChange={(e) => setUrl(e.target.value)} />
            <button type="button" className="btn btn-line shrink-0" aria-label="لصق" onClick={async () => { try { setUrl((await navigator.clipboard.readText()).trim()); } catch {} }}><Icon name="paste" size={18} /></button>
          </div>
        </label>

        <div className="grid sm:grid-cols-3 gap-4">
          <Chips label="الأسلوب" value={mode} set={setMode} opts={MODES} />
          <Chips label="الطول" value={length} set={setLength} opts={LENS} />
          <Chips label="لغة الملخص" value={lang} set={setLang} opts={LANGS} />
        </div>

        {err && (
          <div role="alert" className="border border-coral/40 bg-coral/10 rounded-xl p-3 text-sm font-semibold leading-relaxed">
            {err}
            {tab === "url" && <button type="button" className="underline ms-2" onClick={() => setTab("text")}>جرّب بالنص</button>}
          </div>
        )}

        {busy ? (
          <div className="rounded-xl bg-mist p-4 text-center" role="status">
            <div className="h-2 rounded-full shimmer mb-3" />
            <p className="font-bold">{stage}</p>
            <p className="text-xs text-muted mt-1">{secs} ثانية</p>
          </div>
        ) : <button className="btn btn-coral w-full text-lg"><Icon name="sparkle" size={20} />لخّص</button>}
      </form>

      <details className="card p-4 mt-4">
        <summary className="font-bold cursor-pointer">إزاي أجيب نص الفيديو؟ ومتى أحتاجه؟</summary>
        <div className="text-sm text-muted leading-loose mt-3">
          <p>الرابط بيشتغل مع الفيديوهات العامة. لو الفيديو طويل جداً أو خاص أو مقيّد، أو الحد المجاني خلص، استخدم النص:</p>
          <ol className="list-decimal ms-5 mt-2 space-y-1">
            <li>افتح الفيديو على يوتيوب (من الكمبيوتر أسهل).</li>
            <li>اضغط «المزيد» تحت العنوان، ثم «إظهار النص».</li>
            <li>انسخ النص كله والصقه في تبويب «نص الفيديو».</li>
          </ol>
          <p className="mt-2">النص متاح بس للفيديوهات اللي فيها ترجمة أو نص مكتوب.</p>
        </div>
      </details>

      {items.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display font-bold text-xl mb-3">آخر ملخصاتك</h2>
          <ul className="space-y-3">{items.slice(0, 3).map((i) => <li key={i.id}><VideoCard item={i} /></li>)}</ul>
        </section>
      )}
    </div>
  );
}
