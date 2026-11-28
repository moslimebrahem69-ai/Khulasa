"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/store";
import { BRAND } from "@/lib/brand";
import Icon from "./Icon";
import Toaster from "./Toaster";

const NAV = [
  { href: "/", label: "لخّص", icon: "sparkle" }, { href: "/library", label: "مكتبتي", icon: "library" }, { href: "/more", label: "المزيد", icon: "more" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    useApp.persist.rehydrate();
    setReady(true);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  const active = (h: string) => (h === "/" ? path === "/" : h === "/library" ? path.startsWith("/library") || path.startsWith("/v/") : path.startsWith(h));

  if (!ready) return <div className="min-h-dvh grid place-items-center text-ink"><Icon name="sparkle" size={52} /></div>;

  return (
    <div className="min-h-dvh md:flex">
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col gap-2 p-5 bg-ink text-white sticky top-0 h-dvh print:hidden">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-marker text-ink"><Icon name="sparkle" size={22} /></span>
          <span className="font-display font-bold text-3xl">{BRAND.name}</span>
        </div>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors ${active(n.href) ? "bg-marker text-ink" : "hover:bg-white/10 text-white/80"}`}>
            <Icon name={n.icon} />{n.label}
          </Link>
        ))}
        <p className="mt-auto text-xs text-white/50 leading-relaxed">{BRAND.tagline}</p>
      </aside>

      <main className="flex-1 min-w-0 w-full max-w-6xl mx-auto px-4 md:px-8 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-ink text-white grid grid-cols-3 pb-[env(safe-area-inset-bottom)] print:hidden" aria-label="التنقل">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold ${active(n.href) ? "text-marker" : "text-white/60"}`} aria-current={active(n.href) ? "page" : undefined}>
            <Icon name={n.icon} />{n.label}
          </Link>
        ))}
      </nav>
      <Toaster />
    </div>
  );
}
