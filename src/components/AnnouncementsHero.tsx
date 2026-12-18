"use client";

import { useState, useEffect } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import { useQuery } from "@tanstack/react-query";
import { listActiveAnnouncements } from "@/lib/api/announcements/listActive";
import { apiBaseUrl } from "@/lib/api/utils/api";
import type { Announcement } from "@/entities/Announcement";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const SLIDE_INTERVAL_MS = 15000;
const FALLBACK_HOLD_MS = 2000;
const DEFAULT_BANNER = "/banners/default-banner.png";
const CACHE_KEY = "cached_active_announcements_v1";

const getImageUrl = (id?: string | null) => {
  if (!id) return "";
  if (
    id.startsWith("http://") ||
    id.startsWith("https://") ||
    id.startsWith("/")
  ) {
    return id;
  }
  return `${apiBaseUrl}/attachments/${id}`;
};

interface SlideImageProps {
  desktopSrc: string;
  tabletSrc: string;
  mobileSrc: string;
  alt: string;
}

/**
 * Imagem do slide com art direction: cada faixa de tela usa uma arte diferente.
 * `getImageProps` devolve o `srcSet` otimizado (/_next/image) sem renderizar nada,
 * então montamos o <picture> à mão. O pai precisa ter `position: relative/absolute`.
 */
function SlideImage({
  desktopSrc,
  tabletSrc,
  mobileSrc,
  alt,
}: SlideImageProps) {
  const common = {
    alt,
    fill: true,
    priority: true,
    sizes: "100vw",
    className: "object-cover object-center",
  };

  const { props: imgProps } = getImageProps({ ...common, src: desktopSrc });
  const {
    props: { srcSet: tabletSrcSet },
  } = getImageProps({ ...common, src: tabletSrc });
  const {
    props: { srcSet: mobileSrcSet },
  } = getImageProps({ ...common, src: mobileSrc });

  return (
    <picture className="block w-full h-full">
      <source media="(max-width: 640px)" srcSet={mobileSrcSet} />
      <source media="(max-width: 1024px)" srcSet={tabletSrcSet} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props otimizadas (com alt) vêm de getImageProps */}
      <img {...imgProps} />
    </picture>
  );
}

export function AnnouncementsHero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showFallback, setShowFallback] = useState(true);
  const [cachedAnnouncements, setCachedAnnouncements] = useState<
    Announcement[] | null
  >(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Announcement[];
        if (Array.isArray(parsed)) {
          setCachedAnnouncements(parsed);
        }
      }
    } catch {
      // ignore invalid cache
    }
  }, []);

  const { data } = useQuery({
    queryKey: ["active-announcements"],
    queryFn: listActiveAnnouncements,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (!data?.announcements) return;
    setCachedAnnouncements(data.announcements);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data.announcements));
    } catch {
      // ignore storage quota errors
    }
  }, [data]);

  const announcements: Announcement[] =
    data?.announcements ?? cachedAnnouncements ?? [];

  // Mantém o banner de fallback por 5s após os banners reais serem carregados e faz transição suave
  useEffect(() => {
    if (announcements.length === 0) {
      setShowFallback(true);
      return;
    }

    const timer = setTimeout(() => {
      setShowFallback(false);
    }, FALLBACK_HOLD_MS);

    return () => clearTimeout(timer);
  }, [announcements.length]);

  useEffect(() => {
    if (showFallback || announcements.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % announcements.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [showFallback, announcements.length]);

  const slide = announcements[currentSlide] || announcements[0];
  const hasDynamicSlide = announcements.length > 0 && !!slide;
  const hasSlideContent = Boolean(
    slide?.badgeText?.trim() ||
      slide?.title?.trim() ||
      slide?.description?.trim() ||
      slide?.actionText?.trim(),
  );

  const desktopSrc = hasDynamicSlide ? getImageUrl(slide.coverDesktopId) : "";
  const tabletSrc =
    hasDynamicSlide && slide.coverTabletId
      ? getImageUrl(slide.coverTabletId)
      : desktopSrc;
  const mobileSrc =
    hasDynamicSlide && slide.coverMobileId
      ? getImageUrl(slide.coverMobileId)
      : tabletSrc;

  const hasTabletImage = Boolean(
    !showFallback && hasDynamicSlide && slide.coverTabletId,
  );

  const heightClasses = hasTabletImage
    ? "aspect-square sm:aspect-[4/3] lg:aspect-[1440/632]"
    : "aspect-square sm:aspect-[1440/632]";

  return (
    <section
      className={`relative w-full ${heightClasses} bg-[#14201d] text-white overflow-hidden`}
    >
      {/* 1. Camada dos Banners Dinâmicos (por baixo, aparece com crossfade após 5s) */}
      {hasDynamicSlide && desktopSrc && (
        <div
          className={`absolute inset-0 z-10 transition-opacity duration-1000 ease-in-out ${
            showFallback ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="absolute inset-0 z-0">
            {!hasSlideContent && slide.actionUrl ? (
              <Link
                href={slide.actionUrl}
                aria-label="Acessar destaque"
                className="block w-full h-full"
              >
                <SlideImage
                  desktopSrc={desktopSrc}
                  tabletSrc={tabletSrc}
                  mobileSrc={mobileSrc}
                  alt={slide.title || "Destaque"}
                />
              </Link>
            ) : (
              <SlideImage
                desktopSrc={desktopSrc}
                tabletSrc={tabletSrc}
                mobileSrc={mobileSrc}
                alt={slide.title || "Destaque"}
              />
            )}
          </div>

          {hasSlideContent && (
            <>
              <div className="absolute inset-0 z-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent md:w-3/4 lg:w-3/5" />
              <div className="absolute inset-0 z-0 bg-black/15" />

              <div className="relative z-10 max-w-7xl mx-auto h-full px-6 md:px-12 flex flex-col justify-center">
                <div className="max-w-xl md:max-w-lg lg:max-w-xl py-8 sm:py-12">
                  {slide.badgeText && (
                    <div className="flex items-center gap-2 text-[#d4a359] text-[10px] sm:text-xs lg:text-sm font-semibold uppercase tracking-[0.22em] mb-2 sm:mb-3 lg:mb-4">
                      <span className="h-px w-6 sm:w-8 bg-[#d4a359]/60 inline-block" />
                      <span>{slide.badgeText}</span>
                    </div>
                  )}

                  {slide.title && (
                    <h1
                      className={`${playfair.className} text-2xl sm:text-3xl md:text-4xl lg:text-6xl xl:text-7xl font-semibold text-[#fbf5eb] tracking-tight leading-[1.08] mb-2.5 sm:mb-4 lg:mb-5 drop-shadow-md`}
                    >
                      {slide.title}
                    </h1>
                  )}

                  {slide.description && (
                    <p className="text-xs sm:text-sm md:text-base lg:text-xl text-[#e6ded1] font-sans mb-5 sm:mb-7 leading-relaxed max-w-lg drop-shadow">
                      {slide.description}
                    </p>
                  )}

                  {slide.actionText && (
                    <div>
                      <Link
                        href={slide.actionUrl || "#"}
                        className="inline-flex items-center justify-center px-6 py-2.5 sm:px-7 sm:py-3 rounded-full bg-[#c69247] hover:bg-[#b07d35] text-[#14201d] border border-[#D6A64A]/40 font-semibold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg"
                      >
                        {slide.actionText}
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 2. Camada do Banner de Fallback (sem botão, desaparece suavemente após 5s) */}
      <div
        aria-hidden={hasDynamicSlide && !showFallback}
        className={`absolute inset-0 z-20 transition-opacity duration-1000 ease-in-out ${
          hasDynamicSlide && !showFallback
            ? "opacity-0 pointer-events-none"
            : "opacity-100"
        }`}
      >
        <div className="absolute inset-0 z-0">
          <Image
            src={DEFAULT_BANNER}
            alt="Paróquia São José de Caraguatatuba"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        <div className="absolute inset-0 z-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent md:w-3/4 lg:w-3/5" />
        <div className="absolute inset-0 z-0 bg-black/15" />

        <div className="relative z-10 max-w-7xl mx-auto h-full px-6 md:px-12 flex flex-col justify-center">
          <div className="max-w-xl md:max-w-lg lg:max-w-xl py-8 sm:py-12">
            <div className="flex items-center gap-2 text-[#d4a359] text-[10px] sm:text-xs lg:text-sm font-semibold uppercase tracking-[0.22em] mb-2 sm:mb-3 lg:mb-4">
              <span className="h-px w-6 sm:w-8 bg-[#d4a359]/60 inline-block" />
              <span>MISSA DO PADROEIRO</span>
            </div>

            <h1
              className={`${playfair.className} text-2xl sm:text-3xl md:text-4xl lg:text-6xl xl:text-7xl font-semibold text-[#fbf5eb] tracking-tight leading-[1.08] mb-2.5 sm:mb-4 lg:mb-5 drop-shadow-md`}
            >
              Missa em Honra a São José
            </h1>

            <p className="text-xs sm:text-sm md:text-base lg:text-xl text-[#e6ded1] font-sans leading-relaxed max-w-lg drop-shadow">
              Todo dia 19 na Paróquia Matriz
            </p>
          </div>
        </div>
      </div>

      {/* Indicadores de Slide (Apenas após a saída do fallback e com múltiplos anúncios) */}
      {!showFallback && announcements.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {announcements.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === currentSlide
                  ? "w-6 bg-[#d4a359]"
                  : "w-2 bg-white/40 hover:bg-white/80"
              }`}
              aria-label={`Ir para slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
