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
      className="group flex items-start gap-4 py-4 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8872E]"
    >
      <div className="size-20 shrink-0 rounded-lg overflow-hidden bg-[#ebe2d3] border border-[#D6A64A]/25">
        {/* alt vazio: o título ao lado já descreve o aviso */}
        <NoticeImage notice={notice} shape="square" alt="" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <DioceseBadge notice={notice} />

        <h4
          className="text-lg font-semibold text-[#18351E] group-hover:text-[#B8872E] transition-colors leading-snug line-clamp-2"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {notice.title}
        </h4>

        {notice.summary && (
          <p className="text-sm text-[#5A463B] leading-snug line-clamp-2">
            {notice.summary}
          </p>
        )}

        <div className="mt-0.5 flex items-center justify-between gap-x-3 text-xs text-[#5A463B]/80">
          <span>{getNoticeDateLabel(notice)}</span>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-[#8c6218]">
            Ver<span className="hidden min-[420px]:inline"> comunicado</span>
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
