import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Notice } from "@/entities/Notice";
import { getNoticeDateLabel } from "@/lib/notices/date";
import { DioceseBadge } from "./DioceseBadge";
import { NoticeImage } from "./NoticeImage";

export function RecentNoticeItem({ notice }: { notice: Notice }) {
  return (
    <Link
      href={`/mural-de-avisos/${notice.id}`}
      className="group flex items-start gap-4 py-[18px] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8872E]"
    >
      <div className="relative w-24 sm:w-36 aspect-[3/2] shrink-0 rounded-[10px] overflow-hidden bg-[#ebe2d3] border border-[#D6A64A]/30">
        {/* alt vazio: o título ao lado já descreve o aviso */}
        <NoticeImage notice={notice} shape="square" alt="" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-start gap-1">
        <DioceseBadge notice={notice} />

        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8c6218]">
          {getNoticeDateLabel(notice)}
        </span>

        <h4
          className="text-[22px] font-bold text-[#18351E] group-hover:text-[#8c6218] transition-colors leading-tight line-clamp-3"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {notice.title}
        </h4>

        {notice.summary && (
          <p className="text-sm text-[#5A463B] leading-snug line-clamp-2">
            {notice.summary}
          </p>
        )}
      </div>

      <ArrowRight
        aria-hidden="true"
        className="w-4 h-4 mt-1 shrink-0 text-[#8c6218] transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
