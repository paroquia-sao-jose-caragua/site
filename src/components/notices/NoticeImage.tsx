"use client";

import { useState } from "react";
import { CrossIcon } from "@/components/icons/CrossIcon";
import type { Notice } from "@/entities/Notice";
import { getNoticeImageUrl } from "@/lib/notices/image";

interface NoticeImageProps {
  notice: Notice;
  /** `wide` para áreas panorâmicas 21:9; `square` para miniaturas (1:1 ou 3:2) */
  shape: "wide" | "square";
  alt: string;
}

const COVER_POSITION_CLASS = {
  top: "object-top",
  center: "object-center",
  bottom: "object-bottom",
} as const;

/**
 * Preenche o container do pai. Usa a capa; sem ela, a arte oficial; sem
 * nenhuma das duas (ou se o arquivo falhar), um fundo com a cruz.
 */
export function NoticeImage({ notice, shape, alt }: NoticeImageProps) {
  const coverUrl = getNoticeImageUrl(notice.coverImageId);
  const url = coverUrl || getNoticeImageUrl(notice.imageId);
  const [failedUrl, setFailedUrl] = useState("");

  if (!url || url === failedUrl) {
    return (
      <div
        aria-hidden="true"
        className="w-full h-full flex items-center justify-center bg-[#ebe2d3]"
      >
        <CrossIcon className="w-auto h-1/3 opacity-60" />
      </div>
    );
  }

  // A arte é um cartaz vertical com texto: em área larga aparece inteira,
  // na miniatura é cortada a partir do topo.
  const fit = coverUrl
    ? `object-cover ${COVER_POSITION_CLASS[notice.coverPosition ?? "center"]}`
    : shape === "wide"
      ? "object-contain"
      : "object-cover object-top";

  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      className={`w-full h-full ${fit}`}
    />
  );
}
