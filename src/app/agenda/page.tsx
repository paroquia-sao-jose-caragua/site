"use client";

import Image from "next/image";
import { Suspense, useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Filter,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { listCalendarSchedules } from "@/lib/api/calendar/list";
import type {
  CalendarSchedule,
  EventSchedule,
  Schedule,
} from "@/entities/CalendarSchedule";
import type { Community } from "@/entities/Community";
import { ScheduleModal } from "@/components/ScheduleModal";
import { AgendaDateStrip } from "@/components/agenda/AgendaDateStrip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useCommunities } from "@/lib/api/communities/use-communities";
import dayjs from "dayjs";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const WEEKDAYS_FULL = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
const MONTHS_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

function parseDate(str: string) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDateLabel(dateStr: string, fullWeekday = true) {
  const d = parseDate(dateStr);
  const weekday = (fullWeekday ? WEEKDAYS_FULL : WEEKDAYS)[d.getDay()];
  const day = d.getDate();
  const month = MONTHS_PT[d.getMonth()];
  return `${weekday}, ${day} de ${month}`;
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

function matchesCommunityFilter(
  event: AgendaEvent,
  selectedCommunityId: string,
  communities: Community[],
) {
  if (
    selectedCommunityId === "all" ||
    event.communityId === selectedCommunityId
  ) {
    return true;
  }

  const legacyCommunity = communities.find((c) => c.id === selectedCommunityId);

  if (!legacyCommunity || !event.community.name) {
    return false;
  }

  const eventCommunityName = normalizeText(event.community.name);
  const legacyName = normalizeText(legacyCommunity.name);

  return (
    eventCommunityName.includes(legacyName) ||
    legacyName.includes(eventCommunityName)
  );
}

const getEventTypeLabel = (eventType: EventSchedule["eventType"]): string => {
  switch (eventType) {
    case "mass":
      return "Santa Missa";
    case "pilgrimage":
      return "Peregrinação";
    case "service":
      return "Serviço";
    case "formation":
      return "Formação";
    case "feast":
      return "Festa";
    case "anniversary":
      return "Aniversário";
    case "conference":
      return "Conferência";
    case "meeting":
      return "Encontro";
    case "celebration":
      return "Celebração";
    case "retreat":
      return "Retiro";
    case "liturgical_event":
      return "Evento Litúrgico";
    case "ordination":
      return "Ordenação";
    case "community_event":
      return "Evento Comunitário";
    case "other":
      return "Evento";
    default:
      return "Evento";
  }
};

function getScheduleName(schedule: Schedule) {
  if (schedule.type === "mass" || schedule.eventType === "mass") {
    return "Santa Missa";
  }

  if (schedule.eventType === "feast" && schedule.title?.trim()) {
    return schedule.title.trim();
  }

  return getEventTypeLabel(schedule.eventType);
}

function getScheduleDescription(schedule: Schedule) {
  if (schedule.cancellationReason) {
    return schedule.cancellationReason;
  }

  return schedule.orientations;
}

function isRecurringSchedule(schedule: Schedule) {
  return schedule.type === "mass" && schedule.massType === "ordinary";
}

function mapCalendarToAgendaEvents(calendar: CalendarSchedule[]) {
  return calendar.flatMap((day) => {
    const date = day.date.slice(0, 10);
    const activeSchedules = day.schedules.active;

    if (activeSchedules.length === 0) {
      return [];
    }

    return activeSchedules.map((schedule): AgendaEvent => {
      return {
        id:
          schedule.type === "mass"
            ? `${date}-${schedule.massScheduleId}`
            : `${date}-${schedule.eventScheduleId}`,
        type: schedule.type,
        name: getScheduleName(schedule),
        time:
          schedule.type === "mass" || (schedule.type === "event" && schedule.eventType === "mass")
            ? schedule.startTime
            : schedule.endTime
              ? `${schedule.startTime} — ${schedule.endTime}`
              : schedule.startTime,
        communityId: schedule.community.id,
        location: schedule.community.address,
        orientations: schedule?.orientations,
        ...(schedule.type === "event"
          ? {
              eventType: schedule.eventType,
              customLocation: schedule?.customLocation,
            }
          : {}),
        recurring: isRecurringSchedule(schedule),
        date,
        description: getScheduleDescription(schedule),
        community: schedule.community,
        isPrecept: schedule.isPrecept,
        title: schedule?.title,
        massType: schedule?.massType,
      };
    });
  });
}

interface AgendaEvent {
  id: string;
  name: string;
  type: Schedule["type"];
  time: string;
  communityId: string;
  recurring: boolean;
  date: string; // "YYYY-MM-DD"
  description?: string;
  location: string;
  title?: string;
  isPrecept?: boolean;
  customLocation?: string;
  orientations?: string;
  massType?: "ordinary" | "devotional" | "solemnity" | "sacramental";
  eventType?:
    | "mass"
    | "pilgrimage"
    | "service"
    | "formation"
    | "feast"
    | "anniversary"
    | "conference"
    | "meeting"
    | "celebration"
    | "retreat"
    | "liturgical_event"
    | "ordination"
    | "community_event"
    | "other";
  community: {
    id: string;
    type: Community["type"];
    coverUrl: string;
    name: string;
    address: string;
  };
}

interface EventCardProps {
  event: AgendaEvent;
}

function EventCard({ event }: EventCardProps) {
  const [selectedSchedule, setSelectedSchedule] = useState<AgendaEvent | null>(
    null,
  );

  const communityName = event.community.name;
  const img = event.community.coverUrl;
  const isMass = event.type === "mass" || event.eventType === "mass";
  const hasCustomLocation = Boolean(event.customLocation?.trim());

  return (
    <>
      <div
        onClick={() => setSelectedSchedule(event)}
        className="group bg-[#fbf5eb] border border-[#D6A64A]/40 hover:border-[#B8872E] rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between text-left"
      >
        <div>
          {/* Top row: Time pill, Precept badge, Special badges, Community Avatar */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Horário (sem parecer botão) */}
              <div className="flex items-center gap-1.5 font-mono text-sm sm:text-base font-bold text-[#18351E]">
                <Clock className="w-4 h-4 text-[#B8872E]" />
                <span>{event.time}</span>
              </div>

              {/* Precept Badge (Em destaque sem badge de recorrência) */}
              {event.isPrecept && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#18351E] text-[#eeca94] border border-[#d6a64a]/50 shadow-2xs">
                  ✦ Preceito
                </span>
              )}

              {/* Solemnity Badge */}
              {event.massType === "solemnity" && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#ECD6BD]/40 text-[#B8872E] border border-[#D6A64A]/50">
                  <Sparkles className="w-3 h-3 text-[#B8872E]" />
                  <span>Solenidade</span>
                </span>
              )}
            </div>

            {/* Community Avatar / Cover (oculto quando houver endereço customizado) */}
            {!hasCustomLocation && img && (
              <Image
                src={img}
                alt={communityName || ""}
                className="size-10 rounded-full object-cover ring-2 ring-[#D6A64A]/50 shrink-0"
                width={40}
                height={40}
              />
            )}
          </div>

          {/* Title and Orientations */}
          <div className="space-y-1">
            <h3
              className="text-xl sm:text-2xl font-semibold text-[#18351E] leading-snug group-hover:text-[#B8872E] transition-colors"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              {isMass ? (
                <>
                  Santa Missa
                  {event.massType === "devotional" && event.title
                    ? ` Devocional — ${event.title}`
                    : ""}
                  {event.massType === "solemnity" && event.title
                    ? ` Solene — ${event.title}`
                    : ""}
                  {!event.massType && event.title ? ` — ${event.title}` : ""}
                </>
              ) : (
                event.name
              )}
            </h3>

            {(event.orientations || event.description) && (
              <p className="text-sm sm:text-sm text-[#5A463B] font-serif leading-relaxed line-clamp-2">
                {event.orientations || event.description}
              </p>
            )}
          </div>
        </div>

        {/* Card Footer: Location & discreet arrow */}
        <div className="mt-4 pt-3.5 border-t border-[#D6A64A]/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-sm text-[#5A463B] min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#B8872E] shrink-0" />
            <span className="font-medium text-[#5A463B] group-hover:text-[#18351E] transition-colors truncate">
              {hasCustomLocation
                ? event.customLocation!.trim()
                : `${event.community.type === "parish_church" ? "Paróquia Matriz " : "Capela "} ${communityName}`}
            </span>
          </div>

          <ChevronRight
            aria-hidden="true"
            className="w-4 h-4 text-[#B8872E]/70 group-hover:text-[#18351E] transition-all group-hover:translate-x-0.5 shrink-0"
          />
        </div>
      </div>

      {selectedSchedule && (
        <ScheduleModal
          schedule={selectedSchedule}
          onClose={() => setSelectedSchedule(null)}
        />
      )}
    </>
  );
}

function AgendaPageContent() {
  const today = dayjs();

  const currentMonth = today.month() + 1;
  const currentYear = today.year();

  const nextMonthDate = today.add(1, "month");

  const nextMonth = nextMonthDate.month() + 1;
  const nextYear = nextMonthDate.year();

  const searchParams = useSearchParams();
  const { communities } = useCommunities();

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedCommunityId, setSelectedCommunityId] = useState("all");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [openCommunityFilter, setOpenCommunityFilter] = useState(false);

  const selectedCommunity = useMemo(() => {
    if (selectedCommunityId === "all") return undefined;

    return communities.find((c) => c.id === selectedCommunityId);
  }, [selectedCommunityId, communities]);

  useEffect(() => {
    const param = searchParams.get("comunidade") ?? "all";

    setSelectedCommunityId(param);
  }, [searchParams]);

  const isCurrentMonth = selectedMonth === currentMonth && selectedYear === currentYear;

  const {
    data: currentData,
    isPending,
    isError,
  } = useQuery({
    queryKey: [
      "calendar-schedules",
      selectedYear,
      selectedMonth,
      selectedCommunityId,
    ],
    queryFn: () =>
      listCalendarSchedules({
        month: selectedMonth,
        year: selectedYear,
        communityId:
          selectedCommunityId !== "all" ? selectedCommunityId : undefined,
      }),
    refetchOnWindowFocus: false,
  });

  const { data: nextData } = useQuery({
    queryKey: ["calendar-schedules", nextYear, nextMonth, selectedCommunityId],
    queryFn: () =>
      listCalendarSchedules({
        month: nextMonth,
        year: nextYear,
        communityId:
          selectedCommunityId !== "all" ? selectedCommunityId : undefined,
      }),
    enabled: isCurrentMonth,
    refetchOnWindowFocus: false,
  });

  const todayStr = useMemo(() => dayjs().format("YYYY-MM-DD"), []);

  const data = useMemo(() => {
    if (!isCurrentMonth || isPending || !currentData) {
      return currentData;
    }

    const currentEvents = mapCalendarToAgendaEvents(
      currentData.calendar ?? [],
    ).filter((event) => event.date >= todayStr);

    return currentEvents.length > 0 ? currentData : nextData;
  }, [currentData, nextData, isCurrentMonth, isPending, todayStr]);

  useEffect(() => {
    if (!isCurrentMonth || isPending || !currentData) return;

    const currentEvents = mapCalendarToAgendaEvents(
      currentData.calendar ?? [],
    ).filter((event) => event.date >= todayStr);

    if (currentEvents.length === 0 && nextData?.calendar?.length) {
      setSelectedMonth(nextMonth);
      setSelectedYear(nextYear);
    }
  }, [
    currentData,
    nextData,
    isCurrentMonth,
    isPending,
    nextMonth,
    nextYear,
    todayStr,
  ]);

  const agendaEvents = useMemo(() => {
    return mapCalendarToAgendaEvents(data?.calendar ?? []);
  }, [data?.calendar]);

  const filteredEvents = useMemo(() => {
    return agendaEvents.filter((e) => {
      const d = parseDate(e.date);
      const monthMatch =
        d.getMonth() + 1 === selectedMonth && d.getFullYear() === selectedYear;
      const communityMatch = selectedCommunityId
        ? matchesCommunityFilter(e, selectedCommunityId, communities)
        : undefined;
      const dateMatch = !selectedDate || e.date === selectedDate;
      return monthMatch && communityMatch && dateMatch;
    });
  }, [
    agendaEvents,
    selectedMonth,
    selectedYear,
    selectedCommunityId,
    selectedDate,
    communities,
  ]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, AgendaEvent[]>();
    filteredEvents.forEach((e) => {
      const list = map.get(e.date) ?? [];
      list.push(e);
      map.set(e.date, list);
    });
    return map;
  }, [filteredEvents]);

  const datesToShow = useMemo(() => {
    if (selectedDate) {
      return eventsByDay.has(selectedDate) ? [selectedDate] : [];
    }

    return Array.from(eventsByDay.keys()).sort();
  }, [eventsByDay, selectedDate]);

  const dayMetaByDate = useMemo(() => {
    const map = new Map<
      string,
      {
        isPreceptDay?: boolean;
      }
    >();
    const allDays = [
      ...(currentData?.calendar ?? []),
      ...(nextData?.calendar ?? []),
    ];
    allDays.forEach((day) => {
      const dateStr = day.date.slice(0, 10);
      map.set(dateStr, {
        isPreceptDay: day.isPreceptDay,
      });
    });
    return map;
  }, [currentData?.calendar, nextData?.calendar]);

  const preceptDatesSet = useMemo(() => {
    const s = new Set<string>();
    dayMetaByDate.forEach((meta, d) => {
      if (meta.isPreceptDay) {
        s.add(d);
      }
    });
    return s;
  }, [dayMetaByDate]);

  const eventDatesSet = useMemo(() => {
    const s = new Set<string>();
    const combinedEvents = [
      ...mapCalendarToAgendaEvents(currentData?.calendar ?? []),
      ...mapCalendarToAgendaEvents(nextData?.calendar ?? []),
    ];
    combinedEvents.forEach((e) => {
      if (matchesCommunityFilter(e, selectedCommunityId, communities)) {
        s.add(e.date);
      }
    });
    return s;
  }, [currentData?.calendar, nextData?.calendar, selectedCommunityId, communities]);

  const nextAvailableDate = useMemo(() => {
    if (!selectedDate) return null;
    const sortedDates = Array.from(eventDatesSet).sort();
    return sortedDates.find((d) => d > selectedDate) ?? null;
  }, [eventDatesSet, selectedDate]);

  const clearFilters = () => {
    setSelectedDate("");
    setSelectedCommunityId("all");
  };

  const hasFilters = selectedDate !== "" || selectedCommunityId !== "all";

  return (
    <main className="relative overflow-x-clip bg-[#fbf6ee] min-h-screen pb-8">
      <h1 className="sr-only">Programação da Paróquia</h1>

      {/* Unified Sticky Horizontal Date Strip (Mobile & Desktop), flush with SiteHeader */}
      <AgendaDateStrip
        year={selectedYear}
        month={selectedMonth}
        selectedDate={selectedDate}
        eventDates={eventDatesSet}
        preceptDates={preceptDatesSet}
        onMonthChange={(y, m) => {
          setSelectedYear(y);
          setSelectedMonth(m);
        }}
        onSelectDate={(d) => {
          setSelectedDate(d);
          if (d) {
            const parts = d.split("-").map(Number);
            setSelectedYear(parts[0]);
            setSelectedMonth(parts[1]);
          }
        }}
        rightSlot={
          <Popover
            open={openCommunityFilter}
            onOpenChange={setOpenCommunityFilter}
          >
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Filtrar por comunidade"
                title="Filtrar por comunidade"
                className={[
                  "relative inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  selectedCommunityId !== "all"
                    ? "bg-[#18351E] text-[#ffe7c2] shadow-2xs"
                    : "text-[#5A463B] hover:text-[#18351E] hover:bg-[#ECD6BD]/40",
                ].join(" ")}
              >
                <Filter className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline max-w-[140px] truncate">
                  {selectedCommunity ? selectedCommunity.name : "Comunidade"}
                </span>
                {selectedCommunityId !== "all" && (
                  <span className="sm:hidden absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[#D6A64A]" />
                )}
              </button>
            </PopoverTrigger>

            <PopoverContent
              align="end"
              className="w-72 p-2 bg-[#fbf5eb] border border-[#D6A64A]/50 rounded-2xl shadow-lg"
            >
              <div className="px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#5A463B]">
                Filtrar por comunidade
              </div>
              <div className="mt-1 space-y-0.5 max-h-72 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCommunityId("all");
                    setOpenCommunityFilter(false);
                  }}
                  className={[
                    "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-sm text-left transition-colors cursor-pointer",
                    selectedCommunityId === "all"
                      ? "bg-[#18351E] text-[#ffe7c2] font-semibold"
                      : "text-[#18351E] hover:bg-[#ECD6BD]/40",
                  ].join(" ")}
                >
                  <span>Todas as comunidades</span>
                  {selectedCommunityId === "all" && (
                    <Check className="w-4 h-4 text-[#D6A64A] shrink-0" />
                  )}
                </button>

                {communities.map((c) => {
                  const isSelected = selectedCommunityId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedCommunityId(c.id);
                        setOpenCommunityFilter(false);
                      }}
                      className={[
                        "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-sm text-left transition-colors cursor-pointer",
                        isSelected
                          ? "bg-[#18351E] text-[#ffe7c2] font-semibold"
                          : "text-[#18351E] hover:bg-[#ECD6BD]/40",
                      ].join(" ")}
                    >
                      <span className="truncate">
                        {c.type === "parish_church" ? "Matriz " : "Capela "}
                        {c.name}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#D6A64A] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        }
      />

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 mb-32">
        {/* Active filters bar */}
        {hasFilters && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <span className="text-xs sm:text-sm text-[#5A463B] font-semibold uppercase tracking-wider">
              Filtros ativos:
            </span>
            {selectedDate && (
              <span className="inline-flex items-center gap-1.5 bg-[#fbf5eb] border border-[#D6A64A]/50 text-[#18351E] text-sm px-3 py-1 rounded-xl shadow-2xs font-medium">
                <Calendar size={12} className="text-[#B8872E]" />
                {formatDateLabel(selectedDate).split(",")[0] +
                  ", " +
                  parseDate(selectedDate).getDate() +
                  " de " +
                  MONTHS_PT[parseDate(selectedDate).getMonth()]}
                <button
                  type="button"
                  aria-label="Remover filtro de data"
                  onClick={() => setSelectedDate("")}
                  className="ml-1 text-zinc-400 hover:text-[#18351E] cursor-pointer"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {selectedCommunity && (
              <span className="inline-flex items-center gap-1.5 bg-[#fbf5eb] border border-[#D6A64A]/50 text-[#18351E] text-sm px-3 py-1 rounded-xl shadow-2xs font-medium">
                <MapPin size={12} className="text-[#B8872E]" />
                {selectedCommunity.name}
                <button
                  type="button"
                  aria-label="Remover filtro de comunidade"
                  onClick={() => setSelectedCommunityId("all")}
                  className="ml-1 text-zinc-400 hover:text-[#18351E] cursor-pointer"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-[#B8872E] hover:text-[#18351E] transition-colors font-bold cursor-pointer ml-1"
            >
              Limpar tudo
            </button>
          </div>
        )}

        {/* Day list */}
        <div className="space-y-10">
          {isPending && (
            <div className="bg-[#fbf5eb] border border-[#D6A64A]/30 rounded-3xl p-12 text-center shadow-xs">
              <div className="relative mx-auto mb-3 w-fit">
                <Calendar
                  size={40}
                  className="text-[#B8872E] animate-pulse"
                />
              </div>

              <p className="text-[#18351E] text-base font-semibold">
                Carregando a programação...
              </p>
              <p className="text-sm text-[#5A463B] mt-1">
                Buscando os agendamentos das comunidades
              </p>
            </div>
          )}

          {!isPending && isError && (
            <div className="bg-[#fbf5eb] border border-rose-200 rounded-3xl p-12 text-center shadow-xs">
              <Calendar size={40} className="text-rose-400 mx-auto mb-3" />
              <p className="text-zinc-800 text-base font-semibold">
                Não foi possível carregar a agenda
              </p>
              <p className="text-zinc-500 text-sm mt-1">
                Tente novamente em alguns instantes.
              </p>
            </div>
          )}

          {!isPending &&
            !isError &&
            datesToShow.map((dateStr) => {
              const events = eventsByDay.get(dateStr) ?? [];

              return (
                <div key={dateStr} className="space-y-4">
                  {/* Date Section Header */}
                  <div className="border-b border-[#D6A64A]/25 pb-1">
                    <h2
                      className="text-xl sm:text-2xl font-semibold text-[#18351E]"
                      style={{ fontFamily: "Cormorant Garamond, serif" }}
                    >
                      <span className="sm:hidden">
                        {formatDateLabel(dateStr, false)}
                      </span>
                      <span className="hidden sm:inline">
                        {formatDateLabel(dateStr, true)}
                      </span>
                    </h2>
                  </div>

                  {/* Cards list */}
                  <div className="space-y-4">
                    {events.map((evt, i) => (
                      <EventCard key={`${evt.id}-${i}`} event={evt} />
                    ))}
                  </div>
                </div>
              );
            })}

          {!isPending &&
            !isError &&
            datesToShow.every(
              (d) => (eventsByDay.get(d) ?? []).length === 0,
            ) && (
              <div className="bg-[#fbf5eb] border border-[#D6A64A]/40 rounded-3xl p-10 sm:p-12 text-center shadow-xs">
                <div className="size-16 rounded-2xl bg-[#f3ece0] border border-[#D6A64A]/50 flex items-center justify-center text-[#B8872E] mx-auto mb-4">
                  <Calendar size={32} />
                </div>
                <h3
                  className="text-2xl font-semibold text-[#18351E] mb-2"
                  style={{ fontFamily: "Cormorant Garamond, serif" }}
                >
                  {selectedDate
                    ? "Nenhuma celebração nesta data"
                    : "Nenhum evento encontrado"}
                </h3>
                <p className="text-sm text-[#5A463B] max-w-md mx-auto mb-6">
                  {selectedDate
                    ? "Não há missas ou eventos registrados para este dia com os filtros selecionados."
                    : "Não encontramos celebrações para os filtros selecionados. Tente selecionar outro mês ou limpar os filtros."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {nextAvailableDate && (
                    <button
                      type="button"
                      onClick={() => {
                        const parts = nextAvailableDate.split("-").map(Number);
                        setSelectedYear(parts[0]);
                        setSelectedMonth(parts[1]);
                        setSelectedDate(nextAvailableDate);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#18351E] text-[#ffe7c2] text-sm font-semibold hover:bg-[#234125] transition-colors cursor-pointer shadow-xs"
                    >
                      <span>
                        Próxima celebração:{" "}
                        {formatDateLabel(nextAvailableDate, false)}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                  {selectedDate && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate("")}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#fbf6ee] border border-[#D6A64A]/50 text-[#18351E] text-sm font-semibold hover:bg-[#ECD6BD]/40 transition-colors cursor-pointer shadow-2xs"
                    >
                      Ver mês inteiro
                    </button>
                  )}
                  {hasFilters && !selectedDate && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#18351E] text-[#ffe7c2] text-sm font-semibold hover:bg-[#234125] transition-colors cursor-pointer shadow-xs"
                    >
                      Limpar Filtros
                    </button>
                  )}
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Decorative wave */}
      <div
        className="
          absolute
          bottom-[-2px]
          left-0
          w-[calc(100%+4cm)]
          max-w-none
          ml-[-2cm]
          aspect-[1536/296]
          bg-[url('/wave-separator.svg')]
          bg-no-repeat
          bg-center
          bg-cover
          pointer-events-none
        "
      />
    </main>
  );
}

export default function AgendaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbf6ee]">
          <div className="bg-[#18351e] border-b border-[#d6b686]">
            <div className="max-w-320 mx-auto px-6 py-10">
              <div className="h-4 w-24 rounded bg-[#1f3f26]" />
              <div className="mt-3 h-8 w-72 max-w-full rounded bg-[#1f3f26]" />
            </div>
          </div>
        </div>
      }
    >
      <AgendaPageContent />
    </Suspense>
  );
}
