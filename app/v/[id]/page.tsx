"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/lib/store";
import ResultView from "@/components/ResultView";

export default function Viewer() {
  const { id } = useParams<{ id: string }>();
  const item = useApp((s) => s.items.find((i) => i.id === id));
  if (!item) {
    return (
      <div className="card p-8 text-center mt-6">
        <p className="font-display font-bold text-xl">الملخص ده مش موجود</p>
        <p className="text-muted mt-1">الملخصات محفوظة على الجهاز اللي اتعملت عليه بس.</p>
        <Link href="/library" className="btn btn-ink mt-4">روح للمكتبة</Link>
      </div>
    );
  }
  return <ResultView item={item} />;
}
