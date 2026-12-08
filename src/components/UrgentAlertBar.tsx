"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getActiveUrgentAlert } from "@/lib/api/urgent-alert/getActive";
import { UrgentAlertModal } from "./UrgentAlertModal";
import { AlertTriangle, Info, Sparkles, ArrowRight, X } from "lucide-react";
import type { UrgentAlert } from "@/entities/UrgentAlert";

export function UrgentAlertBar() {
  const [isDismissed, setIsDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["active-urgent-alert"],
    queryFn: getActiveUrgentAlert,
  });

  const alert: UrgentAlert | null = data?.alert ?? null;

  // Check sessionStorage dismissal
  useEffect(() => {
    if (!alert) return;
    const storageKey = `dismissed_alert_${alert.id}_${alert.updatedAt || alert.createdAt || "default"}`;
    if (sessionStorage.getItem(storageKey) === "true") {
      setIsDismissed(true);
    }
  }, [alert]);

  if (!alert || !alert.active || isDismissed) {
    return null;
  }

  const variantConfigs = {
    alert: {
      barBg: "bg-gradient-to-r from-[#701710] via-[#85261d] to-[#701710] text-[#fff8f2] border-b border-[#a8382c]/40",
      badgeBg: "bg-[#54110a] text-amber-200 border-amber-400/30",
      badgeText: "AVISO URGENTE",
      buttonBg: "bg-amber-400 text-stone-950 hover:bg-amber-300 shadow-sm",
      iconPulse: "text-amber-300 animate-pulse",
    },
    info: {
      barBg: "bg-gradient-to-r from-[#0f2617] via-[#153422] to-[#0f2617] text-[#f4efe6] border-b border-emerald-700/30",
      badgeBg: "bg-[#0b1c11] text-emerald-200 border-emerald-400/30",
      badgeText: "COMUNICADO",
      buttonBg: "bg-[#d4a85c] text-[#0f2617] hover:bg-[#e2bb76] shadow-sm",
      iconPulse: "text-emerald-300",
    },
    solemnity: {
      barBg: "bg-gradient-to-r from-[#b6852a] via-[#d6a64a] to-[#b6852a] text-[#fffdf7] border-b border-[#9a6d1c]/50",
      badgeBg: "bg-[#8f6418] text-[#fff8e6] border-[#f2d08a]/40",
      badgeText: "SOLENIDADE",
      buttonBg: "bg-[#fff8e6] text-[#634515] hover:bg-white shadow-sm",
      iconPulse: "text-[#fff3cc] animate-pulse",
    },
  };

  const config = variantConfigs[alert.variant] || variantConfigs.alert;

  return (
    <>
      <aside
        aria-label="Aviso Paroquial Urgente"
        className={`absolute top-0 inset-x-0 z-20 w-full shadow-md select-none transition-all ${config.barBg}`}
      >
        <div className="w-full mx-auto py-2.5 sm:py-3 flex items-center justify-between gap-3 sm:gap-6 cursor-pointer" onClick={() => alert.hasModal && setModalOpen(true)}>
          {/* Letreiro Marquee central */}
          <div className="flex-1 overflow-hidden ticker-wrapper relative cursor-pointer" onClick={() => alert.hasModal && setModalOpen(true)}>
            <div className="animate-ticker text-base sm:text-lg font-semibold tracking-wide">
              {/* Repetição para loop contínuo */}
              {[1, 2, 3, 4].map((i) => (
                <span key={i} className="inline-flex items-center gap-6 pr-6">
                  <span>{alert.text}</span>
                  <span className="opacity-60 text-sm sm:text-base">☩</span>
                </span>
              ))}
             </div>

          </div>
        </div>
      </aside>

      {/* Modal com detalhes caso habilitado */}
      {alert.hasModal && (
        <UrgentAlertModal
          alert={alert}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
