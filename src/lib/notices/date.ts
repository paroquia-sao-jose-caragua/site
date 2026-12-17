import type { Notice } from "@/entities/Notice";

/** Data do evento; sem ela, a data em que o aviso entrou no ar. */
export function getNoticeDateLabel(notice: Notice): string {
  if (notice.eventDate) return notice.eventDate;

  const publishedAt = new Date(notice.startsAt);
  if (Number.isNaN(publishedAt.getTime())) return "";

  const formatted = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "numeric",
    month: "long",
  }).format(publishedAt);

  return `Publicado em ${formatted}`;
}
