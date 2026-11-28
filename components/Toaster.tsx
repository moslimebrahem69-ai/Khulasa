"use client";
import { useEffect, useState } from "react";

export default function Toaster() {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  useEffect(() => {
    const h = (e: Event) => {
      const id = Date.now() + Math.random();
      setItems((p) => [...p, { id, msg: String((e as CustomEvent).detail) }]);
      setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 3000);
    };
    window.addEventListener("khulasa-toast", h);
    return () => window.removeEventListener("khulasa-toast", h);
  }, []);
  return (
    <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-0 z-[70] flex flex-col items-center gap-2 pointer-events-none px-4" role="status" aria-live="polite">
      {items.map((t) => <div key={t.id} className="pop bg-ink text-white rounded-xl px-4 py-3 font-bold shadow-xl">{t.msg}</div>)}
    </div>
  );
}
