import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, getDeadlineStatus } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

const MODE_LABELS: Record<string, string> = {
  online: "Online",
  offline: "On campus",
  hybrid: "Hybrid",
};

async function getSelectedListings() {
  return db.opportunity.findMany({
    where: {
      status: "approved",
      deadline: { gte: new Date() },
    },
    orderBy: [{ savesCount: "desc" }, { viewsCount: "desc" }, { createdAt: "desc" }],
    take: 5,
    include: { source: true },
  });
}

export async function FeaturedOpportunities() {
  const opportunities = await getSelectedListings();

  return (
    <section className="border-b border-rule bg-surface/50">
      <div className="container-main grid gap-10 py-16 min-[900px]:grid-cols-[0.7fr_1.5fr] min-[900px]:gap-16 lg:py-20">
        <div className="self-start">
          <p className="eyebrow">Selected listings</p>
          <h2 className="section-title mt-3 text-ink">Worth a closer look.</h2>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
            The listings students saved and opened most this week. Order is set by saves and views —
            no paid placement.
          </p>
          <Link
            href="/browse"
            className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss hover:decoration-moss"
          >
            View the full register
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div>
          {opportunities.length === 0 ? (
            <p className="border-t border-rule py-10 text-sm text-muted">
              Nothing has been published yet. Check back after the next review.
            </p>
          ) : (
            opportunities.map((opportunity, index) => {
              const deadlineStatus = getDeadlineStatus(opportunity.deadline);
              return (
                <Link
                  key={opportunity.id}
                  href={`/opportunities/${opportunity.id}`}
                  className="group grid grid-cols-[2rem_1fr_auto] gap-4 border-t border-rule py-5 transition-colors last:border-b hover:bg-surface-2/40"
                >
                  <span className="pt-1 font-mono text-[11px] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
                      <span className="text-rust">{opportunity.type}</span>
                      <span className="text-rule-strong">/</span>
                      <span className="text-muted">
                        Deadline {formatDate(opportunity.deadline, "d MMM")}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-[1.3rem] leading-snug text-ink decoration-rule-strong underline-offset-4 group-hover:underline">
                      {opportunity.title}
                    </h3>
                    <p className="mt-1 truncate text-[12px] text-muted">
                      {opportunity.organizer}
                      <span className="px-1.5 text-rule-strong">·</span>
                      {MODE_LABELS[opportunity.mode] ?? opportunity.mode}
                      {opportunity.location ? (
                        <>
                          <span className="px-1.5 text-rule-strong">·</span>
                          {opportunity.location}
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex flex-col items-end justify-between gap-2">
                    <span
                      className={
                        deadlineStatus.variant === "destructive"
                          ? "text-[11px] text-rust"
                          : "text-[11px] text-muted"
                      }
                    >
                      {deadlineStatus.label}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-muted transition-colors group-hover:text-moss"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
