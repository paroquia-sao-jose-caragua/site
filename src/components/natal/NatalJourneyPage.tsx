"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { NATAL_MILESTONES, getInitialNatalMilestoneId } from "./natalData";
import { AdventWeekSidebar } from "../advento/AdventWeekSidebar";
import { AdventWeekContent } from "../advento/AdventWeekContent";
import type { NatalMilestoneId } from "./types";

export function NatalJourneyPage() {
  const [activeId, setActiveId] = useState<NatalMilestoneId>(() =>
    getInitialNatalMilestoneId()
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const contentTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveId(getInitialNatalMilestoneId());
  }, []);

  const activeMilestone =
    NATAL_MILESTONES.find((m) => m.id === activeId) ?? NATAL_MILESTONES[0];

  const handleSelect = (
    id: NatalMilestoneId,
    options?: { scrollToContent?: boolean }
  ) => {
    if (id === activeId) return;
    setIsTransitioning(true);

    window.setTimeout(() => {
      setActiveId(id);
      setIsTransitioning(false);

      if (options?.scrollToContent && contentTopRef.current) {
        contentTopRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 140);
  };

  return (
    <main className="relative w-full min-h-screen overflow-x-clip bg-[#fbf6ee] text-[#18351E] pt-5 pb-20 md:pb-28">
      {/* Ornamentos decorativos sutis */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 left-0 w-32 sm:w-48 md:w-64 lg:w-80 xl:w-96 aspect-[520/512] opacity-40 sm:opacity-60 lg:opacity-75"
      >
        <Image
          src="/destaques/advento/moldura-topo-esquerda.png"
          alt=""
          fill
          sizes="(max-width: 640px) 128px, (max-width: 1024px) 256px, 384px"
          className="object-contain object-left-top"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 right-0 w-32 sm:w-48 md:w-64 lg:w-80 xl:w-96 aspect-[520/512] opacity-40 sm:opacity-60 lg:opacity-75"
      >
        <Image
          src="/destaques/advento/moldura-topo-direita.png"
          alt=""
          fill
          sizes="(max-width: 640px) 128px, (max-width: 1024px) 256px, 384px"
          className="object-contain object-right-top"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-sm text-[#8c7b6c] mb-4 flex items-center gap-2 font-medium"
        >
          <Link href="/" className="hover:text-[#18351E] transition-colors">
            Início
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#B8872E]/60" />
          <span className="text-[#18351E] font-semibold">Tempo do Natal</span>
        </nav>

        {/* Cabeçalho */}
        <header className="mb-10 md:mb-12 text-center">
          <div className="flex items-center justify-center gap-3 sm:gap-4 mb-2">
            <span className="h-px w-10 sm:w-16 bg-[#B8872E]/50" />
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-[0.3em] text-[#B8872E]">
              SOLENIDADE E OITAVA
            </span>
            <span className="h-px w-10 sm:w-16 bg-[#B8872E]/50" />
          </div>

          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-semibold text-[#18351E] leading-tight"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Tempo do Natal
          </h1>

          <p className="text-lg text-[#5A463B] font-serif mt-2.5 max-w-2xl mx-auto leading-relaxed">
            «Hoje nos nasceu o Salvador!» Acompanhe as reflexões da Oitava de Natal.
          </p>

          <div className="mt-5 relative w-full aspect-[16/10] sm:aspect-[16/7] md:aspect-[1230/475] overflow-hidden rounded-3xl border border-[#D6A64A]/35 shadow-sm bg-[#f3ece0]">
            <Image
              src="/destaques/natal/presepio-natal-menino-jesus.jpg"
              alt="Presépio de Natal com o Menino Jesus na manjedoura, Maria, José e a Estrela de Belém"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1280px"
              className="object-cover object-center"
            />
          </div>
        </header>

        {/* Conteúdo + Sidebar */}
        <div
          ref={contentTopRef}
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] gap-2 xl:gap-14 items-start"
        >
          <div className="lg:hidden min-w-0">
            <AdventWeekSidebar
              weeks={NATAL_MILESTONES}
              activeWeekId={activeId}
              onSelectWeek={(id) => handleSelect(id)}
            />
          </div>

          <div
            className={`min-w-0 transition-opacity duration-200 ${
              isTransitioning ? "opacity-0" : "opacity-100"
            }`}
          >
            <AdventWeekContent
              week={activeMilestone}
              onSelectWeek={(id) =>
                handleSelect(id, { scrollToContent: true })
              }
            />
          </div>

          <div className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <AdventWeekSidebar
              weeks={NATAL_MILESTONES}
              activeWeekId={activeId}
              onSelectWeek={(id) =>
                handleSelect(id, { scrollToContent: true })
              }
            />
          </div>
        </div>
      </div>
    </main>
  );
}
