import type { Notice } from "@/entities/Notice";

export function NoticeBadges({ notice }: { notice: Notice }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {notice.scope === "diocesan" && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#18351E] text-[#ffe7c2]">
          Diocese
        </span>
      )}
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECD6BD]/40 text-[#8c6218] border border-[#D6A64A]/50 max-w-full truncate">
        {notice.category || "Comunicado"}
      </span>
    </div>
  );
}
