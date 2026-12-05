"use client";

import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

dayjs.locale("pt-br");

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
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

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month - 1, 1).getDay();
}

interface AgendaDateStripProps {
  year: number;
  month: number;
  selectedDate: string;
  eventDates: Set<string>;
  preceptDates?: Set<string>;
  onSelectDate: (date: string) => void;
  onMonthChange: (year: number, month: number) => void;
  rightSlot?: ReactNode;
}

export function AgendaDateStrip({
  year,
  month,
  selectedDate,
  eventDates,
  preceptDates,
  onSelectDate,
  onMonthChange,
  rightSlot,
}: AgendaDateStripProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Desktop mouse drag-to-scroll state
  const isMouseDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const hasDraggedRef = useRef(false);

  // Calendar popover state
  const [openCalendarPicker, setOpenCalendarPicker] = useState(false);
  const [popoverYear, setPopoverYear] = useState(year);
  const [popoverMonth, setPopoverMonth] = useState(month);

  useEffect(() => {
    setPopoverYear(year);
    setPopoverMonth(month);
  }, [year, month]);

  const todayStr = useMemo(() => dayjs().format("YYYY-MM-DD"), []);
  const currentMonth = useMemo(() => dayjs().month() + 1, []);
  const currentYear = useMemo(() => dayjs().year(), []);

  // Anchor date for centering the strip: selectedDate, or today if viewing current month, or 1st of viewed month
  const anchorDateStr = useMemo(() => {
    if (selectedDate) return selectedDate;
    if (year === currentYear && month === currentMonth) return todayStr;
    return `${year}-${String(month).padStart(2, "0")}-01`;
  }, [selectedDate, year, month, currentYear, currentMonth, todayStr]);

  // Rolling list of days (past 30 to next 120 days around today, expanding if anchor is outside)
  const anchorBucket = Math.floor(dayjs(anchorDateStr).diff(dayjs(), "day") / 60);
  const daysList = useMemo(() => {
    const today = dayjs().startOf("day");
    const anchor = dayjs(anchorDateStr).startOf("day");
    const defaultStart = today.subtract(30, "day");
    const defaultEnd = today.add(120, "day");

    const start = anchor.isBefore(defaultStart)
      ? anchor.subtract(30, "day")
      : defaultStart;
    const end = anchor.isAfter(defaultEnd)
      ? anchor.add(30, "day")
      : defaultEnd;

    const count = end.diff(start, "day");
    const list: dayjs.Dayjs[] = [];
    for (let i = 0; i <= count; i++) {
      list.push(start.add(i, "day"));
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchorBucket]);

  const isViewingTodayContext =
    selectedDate === todayStr ||
    (!selectedDate && year === currentYear && month === currentMonth);

  // Titles for desktop and mobile top bar
  const desktopTitle = useMemo(() => {
    if (selectedDate) {
      const raw = dayjs(selectedDate)
        .locale("pt-br")
        .format("dddd, D [de] MMMM [de] YYYY");
      return raw.charAt(0).toUpperCase() + raw.slice(1);
    }
    return `${MONTHS_PT[month - 1]} de ${year}`;
  }, [selectedDate, month, year]);

  const mobileTitle = useMemo(() => {
    if (selectedDate) {
      return dayjs(selectedDate)
        .locale("pt-br")
        .format("D [de] MMM, YYYY")
        .replace(".", "");
    }
    return `${MONTHS_PT[month - 1]} ${year}`;
  }, [selectedDate, month, year]);

  const centerDateInView = useCallback((dateStr: string, smooth = true) => {
    const container = scrollContainerRef.current;
    const element = dayRefs.current.get(dateStr);
    if (!container || !element) return;

    const containerRect = container.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;
    const elementCenter = elementRect.left + elementRect.width / 2;
    const diff = elementCenter - containerCenter;

    if (Math.abs(diff) > 1) {
      container.scrollTo({
        left: container.scrollLeft + diff,
        behavior: smooth ? "smooth" : ("instant" as ScrollBehavior),
      });
    }
  }, []);

  // Center anchor date on mount and when anchorDateStr changes
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      centerDateInView(anchorDateStr, false);
    });
    const timer = setTimeout(() => {
      centerDateInView(anchorDateStr, false);
    }, 120);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [anchorDateStr, centerDateInView]);

  // Keep centered on window resize
  useEffect(() => {
    const handleResize = () => {
      centerDateInView(anchorDateStr, false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [anchorDateStr, centerDateInView]);

  const selectDateAndSyncMonth = useCallback(
    (dateStr: string, smooth = true) => {
      const d = dayjs(dateStr);
      const nextY = d.year();
      const nextM = d.month() + 1;
      if (nextY !== year || nextM !== month) {
        onMonthChange(nextY, nextM);
      }
      onSelectDate(dateStr);
      requestAnimationFrame(() => centerDateInView(dateStr, smooth));
    },
    [year, month, onMonthChange, onSelectDate, centerDateInView],
  );

  const handleDayClick = (dateStr: string) => {
    if (hasDraggedRef.current) return;
    if (selectedDate === dateStr) {
      onSelectDate("");
      return;
    }
    selectDateAndSyncMonth(dateStr, true);
  };

  const handlePrevDay = () => {
    const target = dayjs(anchorDateStr).subtract(1, "day").format("YYYY-MM-DD");
    selectDateAndSyncMonth(target, true);
  };

  const handleNextDay = () => {
    const target = dayjs(anchorDateStr).add(1, "day").format("YYYY-MM-DD");
    selectDateAndSyncMonth(target, true);
  };

  const handlePrevMonth = () => {
    if (selectedDate) {
      const target = dayjs(selectedDate)
        .subtract(1, "month")
        .format("YYYY-MM-DD");
      selectDateAndSyncMonth(target, true);
    } else {
      const prev = dayjs(`${year}-${String(month).padStart(2, "0")}-01`).subtract(
        1,
        "month",
      );
      onMonthChange(prev.year(), prev.month() + 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedDate) {
      const target = dayjs(selectedDate).add(1, "month").format("YYYY-MM-DD");
      selectDateAndSyncMonth(target, true);
    } else {
      const next = dayjs(`${year}-${String(month).padStart(2, "0")}-01`).add(
        1,
        "month",
      );
      onMonthChange(next.year(), next.month() + 1);
    }
  };

  const handleGoToToday = () => {
    if (currentYear !== year || currentMonth !== month) {
      onMonthChange(currentYear, currentMonth);
    }
    onSelectDate(todayStr);
    requestAnimationFrame(() => centerDateInView(todayStr, true));
  };

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    isMouseDownRef.current = true;
    startXRef.current = e.pageX - container.offsetLeft;
    scrollLeftStartRef.current = container.scrollLeft;
    hasDraggedRef.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDownRef.current) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const x = e.pageX - container.offsetLeft;
    const walk = x - startXRef.current;
    if (Math.abs(walk) > 5) {
      hasDraggedRef.current = true;
    }
    container.scrollLeft = scrollLeftStartRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isMouseDownRef.current = false;
  };

  // Popover mini calendar cells
  const popoverCells = useMemo(() => {
    const daysInMonth = getDaysInMonth(popoverYear, popoverMonth);
    const firstDay = getFirstDayOfMonth(popoverYear, popoverMonth);
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [popoverYear, popoverMonth]);

  const handlePopoverPrevMonth = () => {
    const prev = dayjs(
      `${popoverYear}-${String(popoverMonth).padStart(2, "0")}-01`,
    ).subtract(1, "month");
    setPopoverYear(prev.year());
    setPopoverMonth(prev.month() + 1);
  };

  const handlePopoverNextMonth = () => {
    const next = dayjs(
      `${popoverYear}-${String(popoverMonth).padStart(2, "0")}-01`,
    ).add(1, "month");
    setPopoverYear(next.year());
    setPopoverMonth(next.month() + 1);
  };

  return (
    <section className="sticky top-[57px] min-[950px]:top-[73px] z-20 w-full bg-[#fbf5eb]/95 backdrop-blur-md border-b border-[#D6A64A]/40 shadow-2xs overflow-x-clip">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 space-y-2.5">
        {/* Top Bar: Left "Hoje", Center "< [📅 Title] >", Right "Ver mês" */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="justify-self-start">
            {!isViewingTodayContext && (
              <button
                type="button"
                onClick={handleGoToToday}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-[#fbf6ee] text-[#18351E] border border-[#D6A64A]/50 hover:bg-[#ECD6BD]/40 transition-colors cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3 h-3 text-[#B8872E]" />
                <span>Hoje</span>
              </button>
            )}
          </div>

          <div className="justify-self-center flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Mês anterior"
              className="hidden sm:inline-flex items-center justify-center p-1.5 rounded-lg text-[#5A463B] hover:text-[#18351E] hover:bg-[#ECD6BD]/40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <Popover
              open={openCalendarPicker}
              onOpenChange={(open) => {
                setOpenCalendarPicker(open);
                if (open) {
                  setPopoverYear(year);
                  setPopoverMonth(month);
                }
              }}
            >
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title="Escolher uma data específica"
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full hover:bg-[#ECD6BD]/40 active:bg-[#ECD6BD]/60 transition-colors cursor-pointer"
                >
                  <CalendarIcon className="w-4 h-4 text-[#B8872E] shrink-0" />
                  <span className="sm:hidden text-base font-bold text-[#18351E] tracking-tight font-serif whitespace-nowrap">
                    {mobileTitle}
                  </span>
                  <span
                    className="hidden sm:inline text-lg font-bold text-[#18351E] tracking-tight whitespace-nowrap"
                    style={{ fontFamily: "Cormorant Garamond, serif" }}
                  >
                    {desktopTitle}
                  </span>
                </button>
              </PopoverTrigger>

              <PopoverContent
                align="center"
                className="w-[310px] p-4 bg-[#fbf5eb] border border-[#D6A64A]/50 rounded-2xl shadow-lg"
              >
                <div className="flex items-center justify-between mb-3">
                  <button
                    type="button"
                    onClick={handlePopoverPrevMonth}
                    aria-label="Mês anterior no calendário"
                    className="p-1.5 rounded-lg hover:bg-[#ECD6BD]/40 transition-colors text-[#18351E] cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="text-sm text-[#18351E] font-bold tracking-tight">
                    {MONTHS_PT[popoverMonth - 1]} {popoverYear}
                  </span>
                  <button
                    type="button"
                    onClick={handlePopoverNextMonth}
                    aria-label="Próximo mês no calendário"
                    className="p-1.5 rounded-lg hover:bg-[#ECD6BD]/40 transition-colors text-[#18351E] cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-7 mb-1.5">
                  {WEEKDAYS.map((d) => (
                    <div
                      key={d}
                      className="text-center text-xs text-[#5A463B] font-bold py-1 uppercase tracking-wider"
                    >
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-y-1">
                  {popoverCells.map((day, i) => {
                    if (!day) return <div key={`empty-${i}`} />;
                    const dateStr = `${popoverYear}-${String(popoverMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const isSelected = selectedDate === dateStr;
                    const isToday = dateStr === todayStr;
                    const hasEvent = eventDates.has(dateStr);
                    const hasPrecept = preceptDates?.has(dateStr);

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            onSelectDate("");
                          } else {
                            selectDateAndSyncMonth(dateStr, true);
                          }
                          setOpenCalendarPicker(false);
                        }}
                        className={[
                          "relative flex flex-col items-center justify-center h-9 w-full rounded-xl text-sm transition-all cursor-pointer font-medium",
                          isSelected
                            ? "bg-[#18351E] text-[#ffe7c2] font-bold shadow-2xs"
                            : isToday
                              ? "bg-[#ECD6BD]/55 text-[#18351E] font-semibold border border-[#D6A64A]/60"
                              : hasPrecept
                                ? "text-[#18351E] font-bold bg-[#f3ece0] hover:bg-[#ECD6BD]/40"
                                : "text-[#2b2b2b] hover:bg-[#ECD6BD]/30",
                        ].join(" ")}
                      >
                        {day}
                        {hasEvent && !isSelected && (
                          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 size-1.5 rounded-full bg-[#B8872E]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 pt-3 border-t border-[#D6A64A]/25 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onMonthChange(popoverYear, popoverMonth);
                      onSelectDate("");
                      setOpenCalendarPicker(false);
                    }}
                    className="text-xs font-semibold text-[#18351E] hover:text-[#B8872E] transition-colors cursor-pointer"
                  >
                    Ver {MONTHS_PT[popoverMonth - 1]} inteiro
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleGoToToday();
                      setOpenCalendarPicker(false);
                    }}
                    className="text-xs font-semibold text-[#B8872E] hover:text-[#18351E] transition-colors cursor-pointer"
                  >
                    Ir para hoje
                  </button>
                </div>
              </PopoverContent>
            </Popover>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Próximo mês"
              className="hidden sm:inline-flex items-center justify-center p-1.5 rounded-lg text-[#5A463B] hover:text-[#18351E] hover:bg-[#ECD6BD]/40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="justify-self-end flex items-center gap-1.5">
            {selectedDate && (
              <button
                type="button"
                onClick={() => onSelectDate("")}
                title="Mostrar todas as celebrações do mês"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-[#fbf6ee] text-[#18351E] border border-[#D6A64A]/50 hover:bg-[#ECD6BD]/40 transition-colors cursor-pointer shadow-2xs"
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#B8872E]" />
                <span className="hidden md:inline">Ver mês inteiro</span>
                <span className="md:hidden">Mês</span>
              </button>
            )}
            {rightSlot}
          </div>
        </div>

        {/* Rolling Days Strip */}
        <div className="relative flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevDay}
            aria-label="Dia anterior"
            className="hidden sm:flex items-center justify-center size-8 shrink-0 rounded-lg bg-[#fbf6ee] border border-[#D6A64A]/40 text-[#5A463B] hover:text-[#18351E] hover:bg-[#ECD6BD]/40 transition-colors shadow-2xs cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={scrollContainerRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className="flex items-center gap-1.5 overflow-x-auto select-none py-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden cursor-grab active:cursor-grabbing flex-1"
          >
            {/* Left spacer so the active day centers accurately */}
            <div
              className="shrink-0 pointer-events-none"
              style={{ width: "calc(50% - 36px)" }}
              aria-hidden="true"
            />

            {daysList.map((d) => {
              const dateStr = d.format("YYYY-MM-DD");
              const isSelected = selectedDate === dateStr;
              const isToday = dateStr === todayStr;
              const hasEvent = eventDates.has(dateStr);
              const hasPrecept = preceptDates?.has(dateStr);

              const weekDayName = d.locale("pt-br").format("ddd").replace(".", "");
              const capWeekDay =
                weekDayName.charAt(0).toUpperCase() + weekDayName.slice(1, 3);

              return (
                <button
                  key={dateStr}
                  ref={(el) => {
                    if (el) {
                      dayRefs.current.set(dateStr, el);
                    } else {
                      dayRefs.current.delete(dateStr);
                    }
                  }}
                  type="button"
                  onClick={() => handleDayClick(dateStr)}
                  className={[
                    "flex flex-col items-center py-2 px-2.5 rounded-xl transition-all cursor-pointer relative select-none shrink-0 box-content min-w-[52px]",
                    isSelected
                      ? "bg-[#18351E] text-[#ffe7c2] shadow-xs scale-105 z-10"
                      : isToday
                        ? "bg-[#ECD6BD]/55 text-[#18351E] font-semibold border border-[#D6A64A]/60 hover:bg-[#ECD6BD]/80"
                        : hasPrecept
                          ? "bg-[#f3ece0] text-[#18351E] font-bold hover:bg-[#ECD6BD]/40"
                          : "text-[#5A463B] hover:bg-[#ECD6BD]/30",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "text-[10px] font-semibold mb-0.5 tracking-tight",
                      isSelected ? "text-[#D6A64A]" : "text-[#5A463B]/80",
                    ].join(" ")}
                  >
                    {capWeekDay}
                  </span>

                  <span
                    className={[
                      "text-base font-bold tracking-tight leading-none",
                      isSelected ? "text-[#ffe7c2]" : "text-[#18351E]",
                      isToday && !isSelected ? "underline decoration-[#B8872E]" : "",
                    ].join(" ")}
                  >
                    {d.format("DD")}
                  </span>

                  {/* Event indicator dot */}
                  <span
                    className={[
                      "w-1.5 h-1.5 rounded-full mt-1.5 transition-opacity",
                      isSelected && hasEvent
                        ? "bg-[#D6A64A]"
                        : hasEvent
                          ? "bg-[#B8872E]"
                          : "opacity-0",
                    ].join(" ")}
                  />
                </button>
              );
            })}

            {/* Right spacer so the active day centers accurately */}
            <div
              className="shrink-0 pointer-events-none"
              style={{ width: "calc(50% - 36px)" }}
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={handleNextDay}
            aria-label="Próximo dia"
            className="hidden sm:flex items-center justify-center size-8 shrink-0 rounded-lg bg-[#fbf6ee] border border-[#D6A64A]/40 text-[#5A463B] hover:text-[#18351E] hover:bg-[#ECD6BD]/40 transition-colors shadow-2xs cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
