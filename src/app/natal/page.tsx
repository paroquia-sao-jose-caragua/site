import type { Metadata } from "next";
import { NatalJourneyPage } from "@/components/natal/NatalJourneyPage";

export const metadata: Metadata = {
  title: "Tempo do Natal",
  description:
    "Hoje nos nasceu o Salvador! Acompanhe as reflexões da Oitava do Natal.",
};

export default function NatalPage() {
  return <NatalJourneyPage />;
}
