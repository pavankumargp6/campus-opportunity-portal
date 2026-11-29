"use client";

import { useState, useMemo } from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay, isToday, isBefore } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CalendarViewProps } from "./CalendarView.types";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDeadlineStatus, TYPE_COLORS } from "@/lib/utils";

export function CalendarView({ items, onStatusChange, onRemove }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  // Group items by deadline date
  const itemsByDate = useMemo(() => {
    const map: Record<string, typeof items> = {};
    items.forEach(item => {
      if (item.opportunity?.deadline) {
        const dateKey = format(new Date(item.opportunity.deadline), "yyyy-MM-dd");
        if (!map[dateKey]) map[dateKey] = [];
        map[dateKey].push(item);
      }
    });
    return map;
  }, [items]);

  const days = useMemo(() => {
    const days: Date[] = [];
    let day = calendarStart;
    while (day <= calendarEnd) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  }, [calendarStart, calendarEnd]);

  const weeks = useMemo(() => {
    const weeks: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  }, [days]);

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  const getDayItems = (day: Date) => {
    const key = format(day, "yyyy-MM-dd");
    return itemsByDate[key] || [];
  };

  const isPast = (day: Date) => isBefore(day, new Date()) && !isToday(day);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white min-w-[180px] text-center">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <Button variant="ghost" size="icon" onClick={nextMonth} aria-label="Next month">
            <ChevronRight className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={goToToday} className="ml-auto hidden sm:block">
            <Calendar className="w-4 h-4 mr-1" /> Today
          </Button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
          <div key={day} className="text-center py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 min-h-[500px]">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="contents">
            {week.map((day, dayIndex) => {
              const dayItems = getDayItems(day);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isTodayDay = isToday(day);
              const past = isPast(day);

              return (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={cn(
                    "relative min-h-[100px] p-2 border-r border-b border-gray-200 dark:border-gray-700",
                    !isCurrentMonth && "bg-gray-50 dark:bg-gray-900/50",
                    isTodayDay && "bg-primary-50 dark:bg-primary-900/20",
                    past && "opacity-60"
                  )}
                >
                  <div className={cn(
                    "flex items-center justify-between mb-1",
                    isTodayDay && "text-primary-600 dark:text-primary-400 font-semibold"
                  )}>
                    <span className="text-sm font-medium">{format(day, "d")}</span>
                    {dayItems.length > 0 && (
                      <span className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-1.5 py-0.5 rounded">
                        {dayItems.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 max-h-[80px] overflow-y-auto pr-1">
                    {dayItems.slice(0, 3).map(item => (
                      <div
                        key={item.id}
                        className={cn(
                          "flex items-center gap-2 p-1.5 rounded text-xs cursor-pointer hover:bg-white/50 dark:hover:bg-gray-700/50 truncate",
                          TYPE_COLORS[item.opportunity?.type]?.bg || "bg-gray-100 dark:bg-gray-700"
                        )}
                        onClick={() => window.open(item.opportunity?.url, "_blank")}
                        title={item.opportunity?.title}
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-50 flex-shrink-0" />
                        <span className="truncate font-medium">{item.opportunity?.title}</span>
                        <Badge variant="status" value={item.status} className="text-[10px] px-1.5 py-0">
                          {item.status}
                        </Badge>
                      </div>
                    ))}
                    {dayItems.length > 3 && (
                      <div className="text-center text-xs text-gray-500 dark:text-gray-400 py-1">
                        +{dayItems.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Upcoming Deadlines List */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Upcoming Deadlines</h3>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {items
            .filter(item => item.opportunity?.deadline && new Date(item.opportunity.deadline) >= new Date())
            .sort((a, b) => new Date(a.opportunity.deadline!).getTime() - new Date(b.opportunity.deadline!).getTime())
            .slice(0, 10)
            .map(item => {
              if (!item.opportunity?.deadline) return null;
              const deadline = new Date(item.opportunity.deadline);
              const daysLeft = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              const deadlineStatus = getDeadlineStatus(deadline);

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={cn("w-3 h-3 rounded-full flex-shrink-0", TYPE_COLORS[item.opportunity?.type]?.bg?.replace("bg-", "bg-") || "bg-gray-500")} />
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{item.opportunity?.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.opportunity?.organizer}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <Badge variant="status" value={deadlineStatus.variant === "destructive" ? "pending" : "approved"}>
                      {daysLeft === 0 ? "Today" : daysLeft === 1 ? "Tomorrow" : `${daysLeft} days`}
                    </Badge>
                    <Badge variant="status" value={item.status} className="text-[10px]">
                      {item.status}
                    </Badge>
                  </div>
                </div>
              );
            })}
        </div>
        {items.length === 0 && (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">No upcoming deadlines</p>
        )}
      </div>
    </div>
  );
}