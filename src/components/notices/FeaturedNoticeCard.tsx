import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import type { Notice } from "@/entities/Notice";
import { getNoticeDateLabel } from "@/lib/notices/date";
import { DioceseBadge } from "./DioceseBadge";
import { NoticeImage } from "./NoticeImage";

export function FeaturedNoticeCard({ notice }: { notice: Notice }) {
  const dateLabel = getNoticeDateLabel(notice);

  return (
    <Link
      href={`/mural-de-avisos/${notice.id}`}
      className="group h-full flex flex-col bg-[#fbf5eb] border border-[#D6A64A]/40 hover:border-[#B8872E] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8872E]"
    >
      <div className="relative w-full aspect-[21/9] overflow-hidden bg-[#ebe2d3]">
        <NoticeImage notice={notice} shape="wide" alt={notice.title} />
      </div>

      <div className="flex-1 flex flex-col gap-3 p-5 sm:p-6">
        <DioceseBadge notice={notice} />

        <h3
          className="text-2xl sm:text-3xl font-semibold text-[#18351E] group-hover:text-[#B8872E] transition-colors leading-snug line-clamp-2"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {notice.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#5A463B]">
          {dateLabel && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#B8872E] shrink-0" />
              {dateLabel}
            </span>
          )}
          {notice.eventTime && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#B8872E] shrink-0" />
              {notice.eventTime}
            </span>
          )}
        </div>

        <p className="text-base text-[#5A463B] leading-relaxed line-clamp-3">
          {notice.summary}
        </p>

        <span className="mt-auto pt-3 border-t border-[#D6A64A]/20 inline-flex items-center gap-1.5 text-sm font-semibold text-[#8c6218] group-hover:text-[#18351E] transition-colors">
          Ver comunicado
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
