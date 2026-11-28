import Link from "next/link";
import type { Item } from "@/lib/store";
import { MODES } from "@/lib/brand";
import Icon from "./Icon";

export default function VideoCard({ item, onDelete }: { item: Item; onDelete?: () => void }) {
  const mode = MODES.find((m) => m[0] === item.mode)?.[1];
  return (
    <div className="card overflow-hidden flex">
      <Link href={`/v/${item.id}`} className="flex flex-1 min-w-0">
        {item.videoId ? <img src={`https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`} alt="" className="w-32 sm:w-40 object-cover shrink-0 bg-line" loading="lazy" />
          : <div className="w-32 sm:w-40 shrink-0 grid place-items-center bg-line text-muted text-xs font-bold">من نص</div>}
        <div className="p-3 min-w-0">
          <p className="font-bold leading-snug line-clamp-2">{item.title || "ملخص فيديو"}</p>
          {item.channel && <p className="text-xs text-muted mt-1 truncate">{item.channel}</p>}
          <p className="text-xs text-muted mt-1.5">{new Date(item.createdAt).toLocaleDateString("ar-EG")}{mode ? ` · ${mode}` : ""}</p>
        </div>
      </Link>
      {onDelete && <button onClick={onDelete} aria-label="حذف" className="px-3 text-muted hover:text-coral"><Icon name="trash" size={18} /></button>}
    </div>
  );
}
