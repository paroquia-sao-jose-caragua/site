import type { Notice } from "@/entities/Notice";

export function DioceseBadge({ notice }: { notice: Notice }) {
  if (notice.scope !== "diocesan") return null;

  return (
    <span className="self-start inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#18351E] text-[#ffe7c2]">
      Diocese
    </span>
  );
}
