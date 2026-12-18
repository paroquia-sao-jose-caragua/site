"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { FeaturedNoticeCard } from "@/components/notices/FeaturedNoticeCard";
import { RecentNoticeItem } from "@/components/notices/RecentNoticeItem";
import { getActiveNotices } from "@/lib/api/notices/getActive";
import type { Notice } from "@/entities/Notice";

const OTHER_NOTICES_LIMIT = 4;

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

  const featured =
    eligibleNotices.find((notice) => notice.id === data?.featuredId) ??
    eligibleNotices[0];
  const others = eligibleNotices
    .filter((notice) => notice.id !== featured?.id)
    .slice(0, OTHER_NOTICES_LIMIT);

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

        {isPending ? (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 animate-pulse">
            <div className="lg:col-span-3 rounded-2xl overflow-hidden bg-[#fbf5eb] border border-[#D6A64A]/35">
              <div className="w-full aspect-[21/9] bg-[#ECD6BD]/45" />
              <div className="p-5 space-y-3">
                <div className="h-8 w-3/4 rounded bg-[#ECD6BD]/45" />
                <div className="h-4 w-full rounded bg-[#ECD6BD]/40" />
              </div>
            </div>
            <div className="lg:col-span-2 divide-y divide-[#D6A64A]/30">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4 py-4">
                  <div className="size-20 shrink-0 rounded-lg bg-[#ECD6BD]/45" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-5 w-3/4 rounded bg-[#ECD6BD]/45" />
                    <div className="h-3 w-full rounded bg-[#ECD6BD]/40" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : others.length === 0 ? (
          <div className="max-w-3xl mx-auto">
            <FeaturedNoticeCard notice={featured} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-5">
            <div className="lg:col-span-3 min-w-0">
              <FeaturedNoticeCard notice={featured} />
            </div>

            <div className="lg:col-span-2 min-w-0">
              <h3 className="sr-only">Outros avisos</h3>
              <ul className="divide-y divide-[#D6A64A]/30 border-y border-[#D6A64A]/30 lg:border-t-0 lg:-mt-4">
                {others.map((notice) => (
                  <li key={notice.id} className="min-w-0">
                    <RecentNoticeItem notice={notice} />
                  </li>
                ))}
              </ul>
            </div>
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
