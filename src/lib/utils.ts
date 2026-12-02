import { format, formatDistanceToNow, parseISO, isValid } from "date-fns";

/**
 * Coerce any date-ish value (Prisma Date, JSON string, timestamp) into a Date.
 * JSON responses from the API return ISO strings, so client components must
 * never assume a Date instance.
 */
export function toDate(value: Date | string | number | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return isValid(value) ? value : null;
  if (typeof value === "number") {
    const fromNumber = new Date(value);
    return isValid(fromNumber) ? fromNumber : null;
  }
  const parsed = parseISO(value);
  if (isValid(parsed)) return parsed;
  const fallback = new Date(value);
  return isValid(fallback) ? fallback : null;
}

/**
 * Format date for display
 */
export function formatDate(date: Date | string | null, pattern = "MMM d, yyyy"): string {
  const d = toDate(date);
  if (!d) return "TBA";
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
  const d = toDate(date);
  if (!d) return "Date TBD";
  return formatDistanceToNow(d, { addSuffix: true });
}

/**
 * Days until deadline (negative if passed)
 */
export function daysUntil(date: Date | string | null): number | null {
  const d = toDate(date);
  if (!d) return null;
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
 * Type badge styles. Muted, editorial tints rather than saturated hues.
 */
export const TYPE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "Hackathon": { bg: "bg-rust-soft", text: "text-rust", border: "border-rule" },
  "Coding Contest": { bg: "bg-moss-soft", text: "text-moss", border: "border-rule" },
  "Internship": { bg: "bg-moss-soft", text: "text-moss", border: "border-rule" },
  "Workshop": { bg: "bg-surface-2", text: "text-ink-soft", border: "border-rule" },
  "Scholarship": { bg: "bg-gold-soft", text: "text-gold", border: "border-rule" },
  "Technical Event/Conference": { bg: "bg-surface-2", text: "text-ink-soft", border: "border-rule" },
};

/**
 * Tag styles. One neutral treatment keeps the taxonomy readable without a rainbow.
 */
export const TAG_COLORS: Record<string, string> = {
  "AI/ML": "bg-surface-2 text-ink-soft border-rule",
  "Web Dev": "bg-surface-2 text-ink-soft border-rule",
  "App Dev": "bg-surface-2 text-ink-soft border-rule",
  "Cybersecurity": "bg-surface-2 text-ink-soft border-rule",
  "Data Science": "bg-surface-2 text-ink-soft border-rule",
  "Cloud/DevOps": "bg-surface-2 text-ink-soft border-rule",
  "Blockchain": "bg-surface-2 text-ink-soft border-rule",
  "IoT/Robotics": "bg-surface-2 text-ink-soft border-rule",
  "Competitive Programming": "bg-surface-2 text-ink-soft border-rule",
  "Design/UI-UX": "bg-surface-2 text-ink-soft border-rule",
  "Open Source": "bg-surface-2 text-ink-soft border-rule",
  "General": "bg-surface-2 text-ink-soft border-rule",
};

/**
 * Mode badge
 */
export const MODE_BADGES: Record<string, { label: string; color: string }> = {
  online: { label: "Online", color: "bg-moss-soft text-moss" },
  offline: { label: "On campus", color: "bg-surface-2 text-ink-soft" },
  hybrid: { label: "Hybrid", color: "bg-gold-soft text-gold" },
};

/**
 * Cost badge
 */
export const COST_BADGES: Record<string, { label: string; color: string }> = {
  free: { label: "Free", color: "bg-moss-soft text-moss" },
  paid: { label: "Paid", color: "bg-rust-soft text-rust" },
};

/**
 * Generate iCal (.ics) content for an opportunity
 */
export function generateICal(opportunity: {
  id: string;
  title: string;
  description: string;
  startDate: Date | string | null;
  endDate: Date | string | null;
  deadline: Date | string | null;
  url: string;
  location: string | null;
  organizer: string;
}): string {
  const now = new Date();
  const dtStamp = format(now, "yyyyMMdd'T'HHmmss'Z'");
  const uid = `${opportunity.id}@campus-opportunity-portal`;

  const startDate = toDate(opportunity.startDate);
  const endDate = toDate(opportunity.endDate);

  const dtStart = startDate
    ? format(startDate, "yyyyMMdd'T'HHmmss'Z'")
    : format(now, "yyyyMMdd'T'HHmmss'Z'");

  const dtEnd = endDate
    ? format(endDate, "yyyyMMdd'T'HHmmss'Z'")
    : format(new Date((startDate?.getTime() ?? now.getTime()) + 3600000), "yyyyMMdd'T'HHmmss'Z'");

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
 * Generate Google Calendar "Add to Calendar" URL.
 * Accepts Date objects (server) or ISO strings (client JSON).
 */
export function generateGoogleCalendarUrl(opportunity: {
  title: string;
  description: string;
  startDate: Date | string | null;
  endDate: Date | string | null;
  location: string | null;
  url: string;
}): string {
  const base = "https://calendar.google.com/calendar/render?action=TEMPLATE";
  const params = new URLSearchParams();
  params.set("text", opportunity.title);
  params.set("details", `${opportunity.description}\n\nApply: ${opportunity.url}`);

  const startDate = toDate(opportunity.startDate);
  const endDate = toDate(opportunity.endDate);

  if (startDate) {
    const end = endDate ?? new Date(startDate.getTime() + 3600000);
    params.set(
      "dates",
      `${format(startDate, "yyyyMMdd'T'HHmmss'Z'")}/${format(end, "yyyyMMdd'T'HHmmss'Z'")}`
    );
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
