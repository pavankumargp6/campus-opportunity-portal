"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { OpportunityCard } from "./OpportunityCard";
import { formatDate, relativeTime, cn, getDeadlineStatus, toDate } from "@/lib/utils";
import { Bookmark, Calendar, ExternalLink, Share2, X } from "lucide-react";

interface OpportunityDetailProps {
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
    googleCalendarUrl: string;
    similar: Array<{
      id: string;
      title: string;
      type: string;
      tags: string[];
      deadline: Date | string | null;
      organizer: string;
      mode: string;
      location: string | null;
      prizeOrStipend: string | null;
      url: string;
      deadlineStatus: { label: string; variant: string };
    }>;
  };
  user: { id: string; name: string; email: string; role: string } | null;
}

const MODE_LABELS: Record<string, string> = {
  online: "Online",
  offline: "On campus",
  hybrid: "Hybrid",
};

export function OpportunityDetail({ opportunity, user }: OpportunityDetailProps) {
  const [showCalendarOptions, setShowCalendarOptions] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [shareLabel, setShareLabel] = useState("Share");

  const deadline = toDate(opportunity.deadline);
  const deadlineStatus = getDeadlineStatus(deadline);
  const isUrgent = deadlineStatus.variant === "destructive";

  useEffect(() => {
    if (!showCalendarOptions) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowCalendarOptions(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showCalendarOptions]);

  const handleSave = async (status: string) => {
    setSaving(opportunity.id);
    try {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId: opportunity.id, status }),
      });
      window.location.reload();
    } catch (error) {
      console.error("Failed to save:", error);
    } finally {
      setSaving(null);
    }
  };

  const handleRemove = async () => {
    setSaving(opportunity.id);
    try {
      await fetch(`/api/saved?opportunityId=${opportunity.id}`, { method: "DELETE" });
      window.location.reload();
    } catch (error) {
      console.error("Failed to remove:", error);
    } finally {
      setSaving(null);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: opportunity.title, url: opportunity.url });
      } else {
        await navigator.clipboard.writeText(opportunity.url);
        setShareLabel("Link copied");
        setTimeout(() => setShareLabel("Share"), 2000);
      }
    } catch {
      // Sharing was cancelled; leave the label unchanged.
    }
  };

  return (
    <div className="container-main py-8 lg:py-12">
      <nav
        className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-muted"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <span className="text-rule-strong" aria-hidden="true">/</span>
        <Link href="/browse" className="transition-colors hover:text-ink">
          Register
        </Link>
        <span className="text-rule-strong" aria-hidden="true">/</span>
        <span className="max-w-[220px] truncate text-ink normal-case tracking-normal">
          {opportunity.title}
        </span>
      </nav>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="type" value={opportunity.type} />
            <Badge variant="cost" value={opportunity.cost}>
              {opportunity.cost.charAt(0).toUpperCase() + opportunity.cost.slice(1)}
            </Badge>
            <Badge variant="mode" value={opportunity.mode}>
              {MODE_LABELS[opportunity.mode] ?? opportunity.mode}
            </Badge>
            {opportunity.source && (
              <span className="text-[11px] text-muted">via {opportunity.source.name}</span>
            )}
          </div>

          <h1 className="display mt-4 max-w-3xl text-[clamp(2rem,4vw,3.2rem)] text-ink">
            {opportunity.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
            <span>{opportunity.organizer}</span>
            <span className="text-rule-strong" aria-hidden="true">·</span>
            <span>Posted {relativeTime(opportunity.createdAt)}</span>
            <span className="text-rule-strong" aria-hidden="true">·</span>
            <span>
              {opportunity.viewsCount} views · {opportunity.savesCount} saves
            </span>
          </div>

          <dl className="mt-8 grid grid-cols-2 border-y border-rule md:grid-cols-4">
            <div className="border-b border-rule py-4 pr-4 md:border-b-0 md:border-r">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Deadline
              </dt>
              <dd className={cn("mt-1 text-[13px]", isUrgent ? "text-rust" : "text-ink")}>
                {formatDate(deadline)}
                <span className="mt-0.5 block text-[11px] text-muted">{deadlineStatus.label}</span>
              </dd>
            </div>
            <div className="border-b border-rule py-4 pl-4 md:border-b-0 md:border-r md:pl-4">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Event dates
              </dt>
              <dd className="mt-1 text-[13px] text-ink">
                {opportunity.startDate
                  ? opportunity.endDate
                    ? `${formatDate(opportunity.startDate, "d MMM")} – ${formatDate(opportunity.endDate, "d MMM yyyy")}`
                    : formatDate(opportunity.startDate)
                  : "Not specified"}
              </dd>
            </div>
            <div className="border-b border-rule py-4 pr-4 md:border-b-0 md:border-r md:pl-4">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Where
              </dt>
              <dd className="mt-1 text-[13px] text-ink">
                {MODE_LABELS[opportunity.mode] ?? opportunity.mode}
                {opportunity.location ? (
                  <span className="mt-0.5 block text-[11px] text-muted">{opportunity.location}</span>
                ) : null}
              </dd>
            </div>
            <div className="py-4 md:pl-4">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Cost
              </dt>
              <dd className="mt-1 text-[13px] capitalize text-ink">{opportunity.cost}</dd>
            </div>
          </dl>

          <section className="mt-10">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              About this listing
            </h2>
            <div className="mt-3 max-w-2xl whitespace-pre-wrap text-[14px] leading-7 text-ink-soft">
              {opportunity.description}
            </div>
          </section>

          {opportunity.eligibility && (
            <section className="mt-8 border-l-2 border-gold pl-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                Eligibility
              </h2>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-ink-soft">
                {opportunity.eligibility}
              </p>
            </section>
          )}

          {opportunity.prizeOrStipend && (
            <section className="mt-6 border-l-2 border-moss pl-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-moss">
                Prize / stipend
              </h2>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-ink-soft">
                {opportunity.prizeOrStipend}
              </p>
            </section>
          )}

          {opportunity.tags.length > 0 && (
            <section className="mt-8 border-t border-rule pt-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Domains
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {opportunity.tags.map((tag) => (
                  <Badge key={tag} variant="tag" value={tag}>
                    {tag}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          {opportunity.similar.length > 0 && (
            <section className="mt-10 border-t border-rule pt-6">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-serif text-2xl text-ink">Related listings</h2>
                <Link
                  href={`/browse?type=${encodeURIComponent(opportunity.type)}`}
                  className="text-[12px] text-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss"
                >
                  More like this
                </Link>
              </div>
              <div className="mt-4 grid gap-x-8 md:grid-cols-2">
                {opportunity.similar.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={{
                      ...opp,
                      description: "",
                      eligibility: null,
                      cost: "free",
                      startDate: null,
                      endDate: null,
                      source: null,
                      viewsCount: 0,
                      savesCount: 0,
                      createdAt: new Date(),
                      savedStatus: null,
                      deadlineStatus: opp.deadlineStatus,
                    }}
                    compact
                    showSaveButton={false}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="self-start lg:sticky lg:top-24">
          <div className="border border-rule bg-surface">
            <div className="border-b border-rule p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Deadline
              </p>
              <p className={cn("mt-1 font-serif text-2xl", isUrgent ? "text-rust" : "text-ink")}>
                {formatDate(deadline)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">{deadlineStatus.label}</p>
            </div>

            <div className="space-y-3 p-5">
              <a
                href={opportunity.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button className="w-full gap-2">
                  Official listing
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Button>
              </a>

              <div className="border-t border-rule pt-3">
                {user ? (
                  opportunity.savedStatus ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-[0.1em] text-muted">
                          Status
                        </span>
                        <Badge variant="status" value={opportunity.savedStatus}>
                          {opportunity.savedStatus.charAt(0).toUpperCase() +
                            opportunity.savedStatus.slice(1)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {["saved", "applied", "interested"]
                          .filter((status) => status !== opportunity.savedStatus)
                          .map((status) => (
                            <Button
                              key={status}
                              variant="secondary"
                              size="sm"
                              onClick={() => handleSave(status)}
                              disabled={saving === opportunity.id}
                              className="px-2 text-[11px] capitalize"
                            >
                              {status}
                            </Button>
                          ))}
                      </div>
                      {opportunity.savedStatus !== "dismissed" && (
                        <button
                          type="button"
                          className="text-[12px] text-rust underline decoration-rust/40 underline-offset-4 transition-colors hover:decoration-rust"
                          onClick={handleRemove}
                        >
                          Remove from tracking
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Button
                        variant="secondary"
                        className="w-full gap-2"
                        onClick={() => handleSave("saved")}
                        disabled={saving === opportunity.id}
                      >
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                        Save listing
                      </Button>
                      <div className="grid grid-cols-2 gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSave("applied")}
                          disabled={saving === opportunity.id}
                          className="border border-rule text-[12px]"
                        >
                          Applied
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSave("interested")}
                          disabled={saving === opportunity.id}
                          className="border border-rule text-[12px]"
                        >
                          Interested
                        </Button>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="space-y-2">
                    <p className="text-[12px] leading-5 text-muted">
                      Sign in to save this listing and keep the deadline on your dashboard.
                    </p>
                    <Link href="/login" className="block">
                      <Button className="w-full" size="sm">
                        Sign in
                      </Button>
                    </Link>
                    <Link href="/register" className="block">
                      <Button variant="secondary" className="w-full" size="sm">
                        Create account
                      </Button>
                    </Link>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 border-t border-rule pt-3">
                <button
                  type="button"
                  onClick={() => setShowCalendarOptions(true)}
                  className="inline-flex flex-1 items-center gap-2 text-[12px] font-medium text-ink-soft transition-colors hover:text-moss"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Add to calendar
                </button>
                <span className="text-rule-strong" aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 text-[12px] font-medium text-ink-soft transition-colors hover:text-moss"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {shareLabel}
                </button>
              </div>
            </div>
          </div>

          <dl className="mt-6 border-t border-rule pt-4 text-[12px]">
            <div className="flex justify-between py-1.5">
              <dt className="text-muted">Views</dt>
              <dd className="text-ink-soft">{opportunity.viewsCount.toLocaleString()}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-muted">Saves</dt>
              <dd className="text-ink-soft">{opportunity.savesCount.toLocaleString()}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-muted">Posted</dt>
              <dd className="text-ink-soft">{relativeTime(opportunity.createdAt)}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-muted">Source</dt>
              <dd className="text-ink-soft">{opportunity.source?.name ?? "Office review"}</dd>
            </div>
          </dl>
        </aside>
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
            aria-labelledby="detail-calendar-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="detail-calendar-title" className="font-serif text-xl text-ink">
                  Add to calendar
                </h2>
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
                href={opportunity.googleCalendarUrl}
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
    </div>
  );
}
