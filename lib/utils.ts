export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const ok = (x?: string | null) => (x && /^[\w-]{11}$/.test(x) ? x : null);
export function parseVideoId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s);
    const h = u.hostname.replace(/^(www|m)\./, "");
    if (h === "youtu.be") return ok(u.pathname.slice(1).split("/")[0]);
    if (h.endsWith("youtube.com") || h === "youtube-nocookie.com") {
      if (u.pathname === "/watch") return ok(u.searchParams.get("v"));
      const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([\w-]{11})/);
      if (m) return m[2];
    }
  } catch {}
  return null;
}
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export function parseTime(s: string): number | null {
  const m = s.trim().match(/^(?:(\d+):)?(\d{1,3}):(\d{2})$/);
  return m ? (+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3] : null;
}
export function fmtTime(sec: number) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}
