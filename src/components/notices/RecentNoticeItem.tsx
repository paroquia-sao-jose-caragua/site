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
      className="group h-full flex items-start gap-4 p-3 bg-[#fbf5eb] border border-[#D6A64A]/40 hover:border-[#B8872E] rounded-2xl shadow-xs hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8872E]"
    >
      <div className="w-24 sm:w-28 aspect-square shrink-0 rounded-xl overflow-hidden bg-[#ebe2d3] border border-[#D6A64A]/25">
        {/* alt vazio: o título ao lado já descreve o aviso */}
        <NoticeImage notice={notice} shape="square" alt="" />
      </div>

      <div className="flex-1 min-w-0 self-stretch flex flex-col gap-1.5">
        <DioceseBadge notice={notice} />

        <h4
          className="text-lg font-semibold text-[#18351E] group-hover:text-[#B8872E] transition-colors leading-snug line-clamp-2"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {notice.title}
        </h4>

        {notice.summary && (
          <p className="text-sm text-[#5A463B] leading-relaxed line-clamp-2">
            {notice.summary}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 text-xs text-[#5A463B]">
          <span>{getNoticeDateLabel(notice)}</span>
          <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#8c6218]">
            Ver
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
