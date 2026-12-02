"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { getDeadlineStatus, generateGoogleCalendarUrl, formatDate, cn, toDate } from "@/lib/utils";
import { Bookmark, Calendar, ExternalLink, X } from "lucide-react";
import { useEffect, useState } from "react";

export interface OpportunityCardProps {
  opportunity: {
    id: string;
    title: string;
    description: string;
    type: string;
    tags: string[];
    organizer: string;
    mode: string;
    location: string | null;
    eligibility: string | null;
    cost: string;
    prizeOrStipend: string | null;
    deadline: Date | string | null;
    startDate: Date | string | null;
    endDate: Date | string | null;
    url: string;
    source?: { id: string; name: string } | null;
    viewsCount: number;
    savesCount: number;
    createdAt: Date | string;
    savedStatus?: string | null;
    deadlineStatus: { label: string; variant: string };
    explanation?: string;
  };
  onSave?: (opportunityId: string, status: string) => Promise<void>;
  onRemoveSaved?: (opportunityId: string) => Promise<void>;
  showSaveButton?: boolean;
  compact?: boolean;
}

const MODE_LABELS: Record<string, string> = {
  online: "Online",
  offline: "On campus",
  hybrid: "Hybrid",
};

export function OpportunityCard({
  opportunity,
  onSave,
  onRemoveSaved,
  showSaveButton = true,
  compact = false,
}: OpportunityCardProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [showCalendarOptions, setShowCalendarOptions] = useState(false);

  const deadline = toDate(opportunity.deadline);
  const deadlineStatus = getDeadlineStatus(deadline);
  const isUrgent = deadlineStatus.variant === "destructive";
  const modeLabel = MODE_LABELS[opportunity.mode] ?? opportunity.mode;

  const googleCalUrl = generateGoogleCalendarUrl({
    title: opportunity.title,
    description: opportunity.description,
    startDate: opportunity.startDate,
    endDate: opportunity.endDate,
    location: opportunity.location,
    url: opportunity.url,
  });

  useEffect(() => {
    if (!showCalendarOptions) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowCalendarOptions(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showCalendarOptions]);

  const handleSave = async (status: string) => {
    if (!onSave) return;
    setIsSaving(true);
    try {
      await onSave(opportunity.id, status);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!onRemoveSaved) return;
    setIsSaving(true);
    try {
      await onRemoveSaved(opportunity.id);
    } finally {
      setIsSaving(false);
    }
  };

  if (compact) {
    return (
      <div className="flex items-start justify-between gap-4 border-b border-rule py-4 last:border-b-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
            <span className="text-rust">{opportunity.type}</span>
            <span className="text-rule-strong">/</span>
            <span className="text-muted">{formatDate(deadline, "d MMM")}</span>
          </div>
          <Link
            href={`/opportunities/${opportunity.id}`}
            className="mt-1 block font-serif text-[17px] leading-snug text-ink decoration-rule-strong underline-offset-4 hover:underline"
          >
            {opportunity.title}
          </Link>
          <p className="mt-1 truncate text-[12px] text-muted">
            {opportunity.organizer}
            <span className="px-1.5 text-rule-strong">·</span>
            {modeLabel}
          </p>
        </div>
        <span className={cn("shrink-0 pt-1 text-[11px]", isUrgent ? "text-rust" : "text-muted")}>
          {deadlineStatus.label}
        </span>
      </div>
    );
  }

  return (
    <article className="group flex h-full flex-col border border-rule bg-surface transition-colors hover:border-rule-strong">
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <Badge variant="type" value={opportunity.type} />
            <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
              {modeLabel}
            </span>
            {opportunity.cost === "free" && (
              <>
                <span className="text-rule-strong" aria-hidden="true">·</span>
                <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                  Free
                </span>
              </>
            )}
          </div>

          {showSaveButton && (
            <button
              type="button"
              onClick={() =>
                opportunity.savedStatus
                  ? handleRemove()
                  : handleSave("saved")
              }
              disabled={isSaving}
              aria-label={opportunity.savedStatus ? "Remove from saved" : "Save opportunity"}
              aria-pressed={Boolean(opportunity.savedStatus)}
              className={cn(
                "shrink-0 border p-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss",
                opportunity.savedStatus
                  ? "border-moss bg-moss-soft text-moss"
                  : "border-transparent text-muted hover:border-rule hover:text-ink"
              )}
            >
              <Bookmark
                className="h-4 w-4"
                fill={opportunity.savedStatus ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <h3 className="mt-3 font-serif text-[1.35rem] leading-[1.25] text-ink">
          <Link
            href={`/opportunities/${opportunity.id}`}
            className="decoration-rule-strong underline-offset-4 group-hover:underline"
          >
            {opportunity.title}
          </Link>
        </h3>

        {opportunity.description && (
          <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">
            {opportunity.description}
          </p>
        )}

        {opportunity.explanation && (
          <p className="mt-3 border-l-2 border-moss pl-3 text-[12px] leading-5 text-ink-soft">
            <span className="font-medium text-ink">Why it&apos;s here:</span> {opportunity.explanation}
          </p>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-rule pt-4 text-[12px]">
          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              Deadline
            </dt>
            <dd className={cn("mt-0.5 truncate", isUrgent ? "text-rust" : "text-ink-soft")}>
              {formatDate(deadline)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              Where
            </dt>
            <dd className="mt-0.5 truncate text-ink-soft">
              {modeLabel}
              {opportunity.location ? ` · ${opportunity.location}` : ""}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              Organiser
            </dt>
            <dd className="mt-0.5 truncate text-ink-soft">{opportunity.organizer}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {opportunity.prizeOrStipend ? "Prize / stipend" : "Eligibility"}
            </dt>
            <dd className="mt-0.5 truncate text-ink-soft">
              {opportunity.prizeOrStipend || opportunity.eligibility || "Open to students"}
            </dd>
          </div>
        </dl>

        {opportunity.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {opportunity.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="tag" value={tag}>
                {tag}
              </Badge>
            ))}
            {opportunity.tags.length > 4 && (
              <span className="self-center text-[11px] text-muted">
                +{opportunity.tags.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-rule px-5 py-3">
        <a
          href={opportunity.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-soft transition-colors hover:text-moss"
        >
          Official page
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>

        <div className="flex items-center gap-2.5">
          {opportunity.savedStatus && (
            <Badge variant="status" value={opportunity.savedStatus}>
              {opportunity.savedStatus.charAt(0).toUpperCase() + opportunity.savedStatus.slice(1)}
            </Badge>
          )}
          <button
            type="button"
            onClick={() => setShowCalendarOptions(true)}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-soft transition-colors hover:text-moss"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Calendar
          </button>
          <span className="text-rule-strong" aria-hidden="true">/</span>
          <Link
            href={`/opportunities/${opportunity.id}`}
            className="text-[12px] font-medium text-ink transition-colors hover:text-moss"
          >
            Details
          </Link>
        </div>
      </div>

      {showCalendarOptions && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowCalendarOptions(false)}
        >
          <div
            className="w-full max-w-sm border border-rule bg-surface p-6"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-dialog-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 id="calendar-dialog-title" className="font-serif text-xl text-ink">
                  Add to calendar
                </h4>
                <p className="mt-1 text-[12px] text-muted">{opportunity.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCalendarOptions(false)}
                className="p-1 text-muted transition-colors hover:text-ink"
                aria-label="Close calendar options"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 divide-y divide-rule border-y border-rule">
              <a
                href={`/api/opportunities/${opportunity.id}/calendar.ics`}
                className="flex items-center justify-between gap-4 py-3 text-[13px] text-ink transition-colors hover:text-moss"
              >
                <span>
                  Download .ics file
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Apple Calendar, Outlook, and others
                  </span>
                </span>
                <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={googleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 py-3 text-[13px] text-ink transition-colors hover:text-moss"
              >
                <span>
                  Google Calendar
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Opens a prefilled event
                  </span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowCalendarOptions(false)}
              className="mt-5 w-full border border-rule-strong px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-surface-2"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
