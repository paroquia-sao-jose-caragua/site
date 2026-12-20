import type { HighlightSlideConfig } from "./types";

const LIGHT_PARISH_BACKGROUND = "bg-[#fbf6ee]";
// const MARIAN_LIGHT_BLUE_BACKGROUND =
//   "bg-gradient-to-b from-[#eaf2fa] via-[#f0f5fb] via-80% to-[#fbf6ee]";

const ADVENT_SLIDE: HighlightSlideConfig = {
  id: "tempo-do-advento",
  layout: "advent",
  ariaLabel: "Destaque: Tempo do Advento",
  backgroundClass: LIGHT_PARISH_BACKGROUND,
  eyebrow: "TEMPO DO ADVENTO",
  titleLines: ["Prepare o seu coração.", "Jesus está chegando!"],
  description:
    "O Advento é um tempo de espera e esperança, um convite para preparar o coração e renovar nossa fé na chegada de Jesus.",
  mobileDescription:
    "Um tempo de espera e esperança para preparar o coração para Jesus.",
  complementaryText: "Viva este tempo de fé e preparação conosco.",
  cta: {
    label: "Conheça o Advento",
    href: "/advento",
  },
  images: {
    mobileSrc: "/destaques/advento/coroa-do-advento.png",
    desktopSrc: "/destaques/advento/coroa-do-advento-desktop.png",
    alt: "Coroa do Advento com velas acesas",
    corners: {
      topLeft: "/destaques/advento/moldura-topo-esquerda.png",
      topRight: "/destaques/advento/moldura-topo-direita.png",
      bottomLeft: "/destaques/advento/moldura-base-esquerda.png",
      bottomRight: "/destaques/advento/moldura-base-direita.png",
    },
  },
};

const NATAL_SLIDE: HighlightSlideConfig = {
  id: "tempo-do-natal",
  layout: "advent",
  ariaLabel: "Destaque: Solenidade do Natal do Senhor",
  backgroundClass: LIGHT_PARISH_BACKGROUND,
  eyebrow: "NATAL DO SENHOR",
  titleLines: ["Hoje nos nasceu", "o Salvador!"],
  description:
    "Celebremos o Verbo que se fez carne e habitou entre nós. Acompanhe as reflexões da Oitava do Natal.",
  mobileDescription:
    "Celebremos o nascimento de Jesus e a Oitava do Natal em família.",
  complementaryText: "Viva a alegria do Natal em nossa paróquia.",
  cta: {
    label: "Viver o Tempo do Natal",
    href: "/natal",
  },
  images: {
    mobileSrc: "/destaques/natal/presepio-natal-menino-jesus.jpg",
    desktopSrc: "/destaques/natal/presepio-natal-menino-jesus.jpg",
    alt: "Presépio de Natal com o Menino Jesus na manjedoura, Maria, José e a Estrela de Belém",
    corners: {
      topLeft: "/destaques/advento/moldura-topo-esquerda.png",
      topRight: "/destaques/advento/moldura-topo-direita.png",
      bottomLeft: "/destaques/advento/moldura-base-esquerda.png",
      bottomRight: "/destaques/advento/moldura-base-direita.png",
    },
  },
};

function getSaoPauloDateIso(now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);

    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    if (year && month && day) return `${year}-${month}-${day}`;
  } catch {
    // fallback
  }
  return now.toISOString().slice(0, 10);
}

export function getActiveHighlightsSlides(now = new Date()): HighlightSlideConfig[] {
  const today = getSaoPauloDateIso(now);
  return [today >= "2026-12-24" ? NATAL_SLIDE : ADVENT_SLIDE];
}

export const HIGHLIGHTS_SLIDES: HighlightSlideConfig[] = getActiveHighlightsSlides();
