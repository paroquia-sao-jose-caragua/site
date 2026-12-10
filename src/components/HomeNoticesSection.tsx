"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { getActiveNotices } from "@/lib/api/notices/getActive";
import { apiBaseUrl } from "@/lib/api/utils/api";
import type { Notice } from "@/entities/Notice";

function getNoticeImageUrl(imageId?: string | null): string {
  if (!imageId) return "";
  if (
    imageId.startsWith("http://") ||
    imageId.startsWith("https://") ||
    imageId.startsWith("/")
  ) {
    return imageId;
  }
  return `${apiBaseUrl}/attachments/${imageId}`;
}

/**
 * Converte string de data para timestamp UTC considerando fuso de Brasília (UTC-03:00)
 * quando a string não trouxer offset explícito.
 */
function parseBrasiliaTimestamp(value?: string | null): number | null {
  if (!value) return null;
  const hasOffset = /([Zz]|[+-]\d{2}:?\d{2})$/.test(value);
  const normalized = hasOffset ? value : `${value}-03:00`;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Retorna o timestamp atual no fuso de Brasília.
 */
function getNowBrasiliaTimestamp(): number {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  const isoBrasilia = `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}:${get("second")}-03:00`;
  return Date.parse(isoBrasilia);
}

export function HomeNoticesSection() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["active-notices"],
    queryFn: getActiveNotices,
    refetchOnWindowFocus: false,
  });

  const eligibleNotices = useMemo(() => {
    const raw = data?.notices ?? [];
    const nowMs = getNowBrasiliaTimestamp();

    return raw
      .filter((notice: Notice) => {
        if (!notice.active) return false;
        if (!notice.imageId || !notice.imageId.trim()) return false;

        const startMs = parseBrasiliaTimestamp(notice.startsAt);
        const endMs = parseBrasiliaTimestamp(notice.endsAt);
        if (startMs === null || endMs === null) return false;

        return nowMs >= startMs && nowMs <= endMs;
      })
      .sort((a, b) => {
        const orderA = a.sortOrder ?? 0;
        const orderB = b.sortOrder ?? 0;
        if (orderA !== orderB) return orderA - orderB;
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      });
  }, [data?.notices]);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: false,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect, eligibleNotices.length]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (!isPending && (isError || eligibleNotices.length === 0)) {
    return null;
  }

  return (
    <section
      aria-labelledby="home-notices-heading"
      className="bg-[#f3ece0] border-y border-[#D6A64A]/25 py-14 md:py-20"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Cabeçalho alinhado à esquerda */}
        <div className="max-w-2xl mb-10 text-left">
          <div className="flex items-center gap-3 mb-2.5 text-[#B8872E] text-sm font-semibold uppercase tracking-[0.28em]">
            <span className="h-px w-8 bg-[#B8872E]/50" />
            <span>FIQUE POR DENTRO</span>
          </div>

          <h2
            id="home-notices-heading"
            className="text-3xl md:text-5xl font-semibold text-[#18351E] mb-3"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Avisos e Comunicados
          </h2>

          <p className="text-lg text-[#5A463B] font-serif leading-relaxed">
            Acompanhe as novidades e os próximos acontecimentos.
          </p>
        </div>

        {/* Carrossel de Avisos */}
        {isPending ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-[#fbf5eb] border border-[#D6A64A]/35 rounded-2xl p-4 flex gap-4 h-[216px] animate-pulse"
              >
                <div className="w-32 aspect-[2/3] rounded-xl bg-[#ECD6BD]/45 shrink-0" />
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div className="space-y-2.5">
                    <div className="h-5 w-20 rounded-full bg-[#ECD6BD]/50" />
                    <div className="h-6 w-full rounded bg-[#ECD6BD]/45" />
                    <div className="h-4 w-2/3 rounded bg-[#ECD6BD]/40" />
                  </div>
                  <div className="h-4 w-28 rounded bg-[#ECD6BD]/45" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative">
            {/* Seta Esquerda (Desktop e Tablet) */}
            {canScrollPrev && (
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Aviso anterior"
                className="hidden md:flex items-center justify-center absolute -left-5 top-1/2 -translate-y-1/2 z-10 size-10 rounded-full bg-[#fbf5eb] border border-[#D6A64A]/50 text-[#18351E] shadow-md hover:bg-[#18351E] hover:text-[#ffe7c2] hover:border-[#18351E] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Viewport Embla */}
            <div ref={emblaRef} className="overflow-hidden">
              <div className="flex -ml-4 md:-ml-5">
                {eligibleNotices.map((notice) => {
                  const imageUrl = getNoticeImageUrl(notice.imageId);
                  return (
                    <div
                      key={notice.id}
                      className="pl-4 md:pl-5 shrink-0 basis-[86%] sm:basis-[72%] md:basis-1/2 lg:basis-1/3"
                    >
                      <Link
                        href={`/mural-de-avisos/${notice.id}`}
                        className="group h-full bg-[#fbf5eb] border border-[#D6A64A]/40 hover:border-[#B8872E] rounded-2xl p-4 shadow-xs hover:shadow-md transition-all flex items-stretch gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8872E]"
                      >
                        {/* Miniatura vertical do cartaz (2:3, object-cover) */}
                        <div className="w-28 sm:w-32 aspect-[2/3] rounded-xl overflow-hidden bg-[#ebe2d3] border border-[#D6A64A]/25 shrink-0">
                          <img
                            src={imageUrl}
                            alt={notice.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>

                        {/* Conteúdo à direita */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div className="space-y-2">
                            {/* Badges de Abrangência (apenas Diocese) + Categoria */}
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

                            <h3
                              className="text-xl sm:text-2xl font-semibold text-[#18351E] group-hover:text-[#B8872E] transition-colors leading-snug line-clamp-2"
                              style={{ fontFamily: "Cormorant Garamond, serif" }}
                            >
                              {notice.title}
                            </h3>

                            {(notice.eventDate || notice.eventTime) && (
                              <div className="space-y-1 text-xs sm:text-sm text-[#5A463B]">
                                {notice.eventDate && (
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <Calendar className="w-3.5 h-3.5 text-[#B8872E] shrink-0" />
                                    <span className="truncate">
                                      {notice.eventDate}
                                    </span>
                                  </div>
                                )}
                                {notice.eventTime && (
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <Clock className="w-3.5 h-3.5 text-[#B8872E] shrink-0" />
                                    <span className="truncate">
                                      {notice.eventTime}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="pt-2 mt-2 border-t border-[#D6A64A]/20">
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8c6218] group-hover:text-[#18351E] transition-colors">
                              <span>Ver comunicado</span>
                              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Seta Direita (Desktop e Tablet) */}
            {canScrollNext && (
              <button
                type="button"
                onClick={scrollNext}
                aria-label="Próximo aviso"
                className="hidden md:flex items-center justify-center absolute -right-5 top-1/2 -translate-y-1/2 z-10 size-10 rounded-full bg-[#fbf5eb] border border-[#D6A64A]/50 text-[#18351E] shadow-md hover:bg-[#18351E] hover:text-[#ffe7c2] hover:border-[#18351E] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Botão centralizado para o Mural completo */}
        <div className="mt-10 flex items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="hidden sm:block h-px flex-1 max-w-44 bg-[#D6A64A]/35"
          />
          <Link
            href="/mural-de-avisos"
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#18351E] hover:bg-[#234b2b] text-[#fbf6ee] font-semibold text-sm sm:text-base shadow-sm hover:shadow-md transition-all"
          >
            <span>Ver todos os avisos</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <span
            aria-hidden="true"
            className="hidden sm:block h-px flex-1 max-w-44 bg-[#D6A64A]/35"
          />
        </div>
      </div>
    </section>
  );
}
