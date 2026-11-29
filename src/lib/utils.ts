import { format, formatDistanceToNow, parseISO, isValid } from "date-fns";

/**
 * Format date for display
 */
export function formatDate(date: Date | string | null, pattern = "MMM d, yyyy"): string {
  if (!date) return "TBA";
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return "Invalid Date";
  return format(d, pattern);
}

/**
 * Format date and time
 */
export function formatDateTime(date: Date | string | null): string {
  return formatDate(date, "MMM d, yyyy 'at' h:mm a");
}

/**
 * Relative time (e.g., "in 3 days", "2 hours ago")
 */
export function relativeTime(date: Date | string | null): string {
  if (!date) return "Date TBD";
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return "Invalid Date";
  return formatDistanceToNow(d, { addSuffix: true });
}

/**
 * Days until deadline (negative if passed)
 */
export function daysUntil(date: Date | string | null): number | null {
  if (!date) return null;
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return null;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Deadline status badge
 */
export function getDeadlineStatus(date: Date | string | null): { label: string; variant: "default" | "destructive" | "warning" | "success" } {
  const days = daysUntil(date);
  if (days === null) return { label: "No deadline", variant: "default" };
  if (days < 0) return { label: "Expired", variant: "destructive" };
  if (days === 0) return { label: "Due today", variant: "destructive" };
  if (days <= 1) return { label: "Due tomorrow", variant: "destructive" };
  if (days <= 3) return { label: `In ${days} days`, variant: "destructive" };
  if (days <= 7) return { label: `In ${days} days`, variant: "warning" };
  if (days <= 14) return { label: `In ${days} days`, variant: "warning" };
  return { label: `In ${days} days`, variant: "success" };
}

/**
 * Type badge color mapping
 */
export const TYPE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "Hackathon": { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-800 dark:text-purple-300", border: "border-purple-200 dark:border-purple-800" },
  "Coding Contest": { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-800 dark:text-blue-300", border: "border-blue-200 dark:border-blue-800" },
  "Internship": { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-800 dark:text-green-300", border: "border-green-200 dark:border-green-800" },
  "Workshop": { bg: "bg-orange-100 dark:bg-orange-900/30", text: "text-orange-800 dark:text-orange-300", border: "border-orange-200 dark:border-orange-800" },
  "Scholarship": { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-800 dark:text-amber-300", border: "border-amber-200 dark:border-amber-800" },
  "Technical Event/Conference": { bg: "bg-indigo-100 dark:bg-indigo-900/30", text: "text-indigo-800 dark:text-indigo-300", border: "border-indigo-200 dark:border-indigo-800" },
};

/**
 * Tag color mapping
 */
export const TAG_COLORS: Record<string, string> = {
  "AI/ML": "bg-gradient-to-r from-purple-500 to-pink-500",
  "Web Dev": "bg-gradient-to-r from-blue-500 to-cyan-500",
  "App Dev": "bg-gradient-to-r from-pink-500 to-rose-500",
  "Cybersecurity": "bg-gradient-to-r from-red-500 to-orange-500",
  "Data Science": "bg-gradient-to-r from-emerald-500 to-teal-500",
  "Cloud/DevOps": "bg-gradient-to-r from-sky-500 to-blue-500",
  "Blockchain": "bg-gradient-to-r from-yellow-500 to-amber-500",
  "IoT/Robotics": "bg-gradient-to-r from-violet-500 to-purple-500",
  "Competitive Programming": "bg-gradient-to-r from-orange-500 to-red-500",
  "Design/UI-UX": "bg-gradient-to-r from-fuchsia-500 to-pink-500",
  "Open Source": "bg-gradient-to-r from-green-500 to-emerald-500",
  "General": "bg-gradient-to-r from-gray-500 to-slate-500",
};

/**
 * Mode badge
 */
export const MODE_BADGES: Record<string, { label: string; color: string }> = {
  online: { label: "Online", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  offline: { label: "Offline", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  hybrid: { label: "Hybrid", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300" },
};

/**
 * Cost badge
 */
export const COST_BADGES: Record<string, { label: string; color: string }> = {
  free: { label: "Free", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  paid: { label: "Paid", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300" },
};

/**
 * Generate iCal (.ics) content for an opportunity
 */
export function generateICal(opportunity: {
  id: string;
  title: string;
  description: string;
  startDate: Date | null;
  endDate: Date | null;
  deadline: Date | null;
  url: string;
  location: string | null;
  organizer: string;
}): string {
  const now = new Date();
  const dtStamp = format(now, "yyyyMMdd'T'HHmmss'Z'");
  const uid = `${opportunity.id}@campus-opportunity-portal`;

  const dtStart = opportunity.startDate
    ? format(opportunity.startDate, "yyyyMMdd'T'HHmmss'Z'")
    : format(now, "yyyyMMdd'T'HHmmss'Z'");

  const dtEnd = opportunity.endDate
    ? format(opportunity.endDate, "yyyyMMdd'T'HHmmss'Z'")
    : format(new Date((opportunity.startDate?.getTime() ?? now.getTime()) + 3600000), "yyyyMMdd'T'HHmmss'Z'");

  const description = [
    opportunity.description,
    "",
    `Organizer: ${opportunity.organizer}`,
    `Mode: ${opportunity.location || "Online"}`,
    `Apply: ${opportunity.url}`,
    "",
    `Deadline: ${opportunity.deadline ? formatDate(opportunity.deadline) : "N/A"}`,
  ].join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Campus Opportunity Portal//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${opportunity.title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${opportunity.location || "Online"}`,
    `URL:${opportunity.url}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/**
 * Generate Google Calendar "Add to Calendar" URL
 */
export function generateGoogleCalendarUrl(opportunity: {
  title: string;
  description: string;
  startDate: Date | null;
  endDate: Date | null;
  location: string | null;
  url: string;
}): string {
  const base = "https://calendar.google.com/calendar/render?action=TEMPLATE";
  const params = new URLSearchParams();
  params.set("text", opportunity.title);
  params.set("details", `${opportunity.description}\n\nApply: ${opportunity.url}`);

  if (opportunity.startDate) {
    params.set("dates", `${format(opportunity.startDate, "yyyyMMdd'T'HHmmss'Z'")}/${format(opportunity.endDate || new Date(opportunity.startDate.getTime() + 3600000), "yyyyMMdd'T'HHmmss'Z'")}`);
  }

  if (opportunity.location) {
    params.set("location", opportunity.location);
  }

  return `${base}&${params.toString()}`;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

/**
 * Classnames utility (clsx alternative)
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Generate slug from string
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-")
    .trim();
}

/**
 * Parse JSON safely
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat().format(num);
}