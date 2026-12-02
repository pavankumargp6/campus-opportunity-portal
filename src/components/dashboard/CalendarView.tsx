"use client";

import { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isToday,
  isBefore,
} from "date-fns";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CalendarViewProps } from "./CalendarView.types";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { cn, formatDate, getDeadlineStatus, toDate } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function typeAccent(type?: string) {
  switch (type) {
    case "Hackathon":
      return "border-l-rust";
    case "Scholarship":
      return "border-l-gold";
    case "Workshop":
    case "Technical Event/Conference":
      return "border-l-rule-strong";
    default:
      return "border-l-moss";
  }
}

export function CalendarView({ items }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  // Group items by deadline date. Deadlines arrive from JSON APIs as strings.
  const itemsByDate = useMemo(() => {
    const map: Record<string, typeof items> = {};
    items.forEach((item) => {
      const deadline = toDate(item.opportunity?.deadline);
      if (!deadline) return;
      const dateKey = format(deadline, "yyyy-MM-dd");
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(item);
    });
    return map;
  }, [items]);

  const days = useMemo(() => {
    const result: Date[] = [];
    let day = calendarStart;
    while (day <= calendarEnd) {
      result.push(day);
      day = addDays(day, 1);
    }
    return result;
  }, [calendarStart, calendarEnd]);

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  const getDayItems = (day: Date) => itemsByDate[format(day, "yyyy-MM-dd")] || [];
  const isPast = (day: Date) => isBefore(day, new Date()) && !isToday(day);

  const upcoming = items
    .map((item) => ({ item, deadline: toDate(item.opportunity?.deadline) }))
    .filter((entry): entry is { item: (typeof items)[number]; deadline: Date } => Boolean(entry.deadline))
    .filter((entry) => entry.deadline.getTime() >= Date.now())
    .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
    .slice(0, 10);

  return (
    <div className="border border-rule bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="min-w-[160px] text-center font-serif text-lg text-ink">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <Button variant="ghost" size="icon" onClick={nextMonth} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="secondary" size="sm" onClick={goToToday} className="gap-1.5">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          Today
        </Button>
      </div>

      <div className="grid grid-cols-7 border-b border-rule">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          const dayItems = getDayItems(day);
          const inMonth = isSameMonth(day, currentMonth);
          const today = isToday(day);
          const past = isPast(day);
          const isLastColumn = index % 7 === 6;

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "relative min-h-[96px] border-b border-rule p-1.5",
                !isLastColumn && "border-r",
                !inMonth && "bg-surface-2/40",
                today && "bg-moss-soft/50",
                past && "opacity-55"
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    "flex h-5 min-w-5 items-center justify-center px-1 text-[11px] font-medium",
                    today
                      ? "border border-moss bg-paper text-moss"
                      : inMonth
                        ? "text-ink-soft"
                        : "text-muted"
                  )}
                >
                  {format(day, "d")}
                </span>
                {dayItems.length > 0 && (
                  <span className="text-[10px] tabular-nums text-muted">{dayItems.length}</span>
                )}
              </div>

              <div className="max-h-[70px] space-y-1 overflow-y-auto pr-0.5">
                {dayItems.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => window.open(item.opportunity?.url, "_blank")}
                    title={item.opportunity?.title}
                    className={cn(
                      "block w-full truncate border-l-2 bg-paper px-1.5 py-1 text-left text-[10px] leading-tight text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink",
                      typeAccent(item.opportunity?.type)
                    )}
                  >
                    {item.opportunity?.title}
                  </button>
                ))}
                {dayItems.length > 3 && (
                  <p className="px-1.5 text-[10px] text-muted">+{dayItems.length - 3} more</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-4 py-4">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-serif text-lg text-ink">Upcoming deadlines</h3>
          <span className="text-[11px] text-muted">Next 10 tracked</span>
        </div>

        {upcoming.length === 0 ? (
          <p className="mt-3 border-t border-rule pt-4 text-[13px] text-muted">
            No upcoming deadlines among your tracked listings.
          </p>
        ) : (
          <ul className="mt-2">
            {upcoming.map(({ item, deadline }) => {
              const deadlineStatus = getDeadlineStatus(deadline);
              return (
                <li
                  key={item.id}
                  className="grid grid-cols-[1fr_auto] items-baseline gap-3 border-t border-rule py-2.5"
                >
                  <div className="min-w-0">
                    <a
                      href={item.opportunity?.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-[13px] font-medium text-ink decoration-rule-strong underline-offset-4 hover:underline"
                    >
                      {item.opportunity?.title}
                    </a>
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {item.opportunity?.organizer}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-right">
                    <span
                      className={cn(
                        "text-[11px]",
                        deadlineStatus.variant === "destructive" ? "text-rust" : "text-muted"
                      )}
                    >
                      {formatDate(deadline, "d MMM")} · {deadlineStatus.label}
                    </span>
                    <Badge variant="status" value={item.status} className="capitalize">
                      {item.status}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
