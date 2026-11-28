"use client";
import { useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { LANGS, LENS, LINKS, MODES } from "@/lib/brand";
import { toast } from "@/lib/toast";
import InstallButton from "@/components/InstallButton";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card p-5"><h2 className="font-display font-bold text-lg mb-3">{title}</h2>{children}</section>;
}

export default function More() {
  const st = useApp();
  const { prefs } = st;
  const [key, setKey] = useState(prefs.userKey);
  const file = useRef<HTMLInputElement>(null);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([st.exportData()], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `khulasa-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  };
  const importJson = async (f?: File) => {
    if (!f) return;
    if (!confirm("الاستيراد هيستبدل ملخصاتك الحالية. متأكد؟")) return;
    toast(st.importData(await f.text()) ? "اتستورد النسخة الاحتياطية" : "الملف غير صالح");
    if (file.current) file.current.value = "";
  };
  const Row = <T extends string>({ label, value, opts, set }: { label: string; value: T; opts: [T, string][]; set: (v: T) => void }) => (
    <div className="mb-3"><p className="text-xs font-bold text-muted mb-1.5">{label}</p><div className="flex flex-wrap gap-2">{opts.map(([id, l]) => <button key={id} aria-pressed={value === id} className="chip" onClick={() => set(id)}>{l}</button>)}</div></div>
  );

  return (
    <div className="space-y-5 max-w-3xl">
      <h1 className="font-display font-bold text-3xl">المزيد</h1>

      <Card title="الإعدادات الافتراضية">
        <Row label="الأسلوب" value={prefs.mode} opts={MODES} set={(v) => st.setPrefs({ mode: v })} />
        <Row label="الطول" value={prefs.length} opts={LENS} set={(v) => st.setPrefs({ length: v })} />
        <Row label="لغة الملخص" value={prefs.lang} opts={LANGS} set={(v) => st.setPrefs({ lang: v })} />
      </Card>

      <Card title="مفتاحك الخاص (اختياري)">
        <p className="text-sm text-muted leading-relaxed">الخدمة المجانية ليها حد يومي وحد لطول الفيديو. لو خلصت أو عايز تلخّص فيديوهات أطول، استخدم مفتاح Gemini بتاعك. المفتاح بيتحفظ في متصفحك بس، والطلبات بتروح من متصفحك لجوجل مباشرة ومش بتعدي على سيرفرنا. تجيبه مجاناً من aistudio.google.com/apikey.</p>
        <div className="flex gap-2 mt-3">
          <input className="input" dir="ltr" type="password" autoComplete="off" placeholder="API key" value={key} onChange={(e) => setKey(e.target.value)} aria-label="مفتاح Gemini" />
          <button className="btn btn-ink shrink-0" onClick={() => { st.setPrefs({ userKey: key.trim() }); toast(key.trim() ? "اتحفظ المفتاح" : "اتمسح المفتاح"); }}>حفظ</button>
        </div>
        <p className="text-xs text-muted mt-2">{prefs.userKey ? "بتستخدم مفتاحك الخاص حالياً." : "بتستخدم الخدمة المجانية المشتركة حالياً."}</p>
      </Card>

      <Card title="التطبيق والنسخ الاحتياطي">
        <InstallButton />
        <p className="text-sm text-muted mt-4 leading-relaxed">ملخصاتك محفوظة على جهازك بس. لو غيّرت الجهاز أو مسحت بيانات المتصفح هتضيع، فاعمل نسخة احتياطية (المفتاح الخاص مش بيتصدّر).</p>
        <div className="flex flex-wrap gap-3 mt-3">
          <button className="btn btn-line" onClick={exportJson}>تصدير نسخة</button>
          <button className="btn btn-line" onClick={() => file.current?.click()}>استيراد نسخة</button>
          <input ref={file} type="file" accept="application/json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} />
          <button className="btn btn-line text-coral" onClick={() => confirm("هتمسح كل الملخصات نهائياً. متأكد؟") && st.clearItems()}>مسح المكتبة</button>
        </div>
      </Card>

      <Card title="الخصوصية وحدود الأداة">
        <ul className="text-sm text-muted leading-loose list-disc ms-5">
          <li>رابط الفيديو (أو النص اللي تلصقه) بيتبعت لخدمة Google Gemini علشان يتلخّص. مع الخدمة المشتركة بيعدّي على سيرفرنا ومش بنخزنه.</li>
          <li>الخطة المجانية في Gemini ممكن تستخدم المدخلات لتحسين منتجات جوجل، فمتبعتش محتوى سري.</li>
          <li>يشتغل مع الفيديوهات العامة بس. الفيديوهات الخاصة والمقيّدة والبث المباشر ممكن ما تتلخصش.</li>
          <li>الملخص مولّد بالذكاء الاصطناعي وممكن يغلط، وبيتضمن ملاحظة لو الصوت مش واضح. راجع المعلومات المهمة في الفيديو نفسه.</li>
        </ul>
      </Card>

      <p className="text-center text-sm text-muted pb-4">تطوير: مسلم إبراهيم · {Object.entries(LINKS).map(([k, v], i) => <span key={k}>{i ? " · " : ""}<a href={v} target="_blank" rel="noopener noreferrer" className="underline capitalize">{k}</a></span>)}</p>
    </div>
  );
}
