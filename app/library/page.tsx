"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import VideoCard from "@/components/VideoCard";

export default function Library() {
  const { items, removeItem } = useApp();
  const [q, setQ] = useState("");
  const list = items.filter((i) => !q || (i.title + i.channel + i.result.tldr).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5">
      <h1 className="font-display font-bold text-3xl">مكتبتي</h1>
      {items.length === 0 ? (
        <div className="card p-8 text-center"><p className="font-display font-bold text-xl">لسه مفيش ملخصات</p><p className="text-muted mt-1">أول ملخص هتعمله هيتحفظ هنا تلقائي.</p><Link href="/" className="btn btn-ink mt-4">لخّص فيديو</Link></div>
      ) : (
        <>
          <input className="input" placeholder="ابحث في ملخصاتك..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث" />
          {list.length === 0 ? <p className="text-center text-muted py-8">مفيش نتائج.</p> : (
            <ul className="grid md:grid-cols-2 gap-3">{list.map((i) => <li key={i.id}><VideoCard item={i} onDelete={() => confirm("تحذف الملخص ده؟") && removeItem(i.id)} /></li>)}</ul>
          )}
        </>
      )}
    </div>
  );
}
