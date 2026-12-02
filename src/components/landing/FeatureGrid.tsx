import Link from "next/link";
import { db } from "@/lib/db";
import { ArrowUpRight } from "lucide-react";

const CATEGORY_ROWS = [
  {
    type: "Hackathon",
    label: "Hackathons",
    description: "Build weekends and multi-day competitions, online and on campus.",
  },
  {
    type: "Coding Contest",
    label: "Coding contests",
    description: "Rated rounds, ICPC-style contests, and company-hosted challenges.",
  },
  {
    type: "Internship",
    label: "Internships",
    description: "Summer, semester, and year-round roles with published stipends.",
  },
  {
    type: "Workshop",
    label: "Workshops",
    description: "Short, hands-on sessions run by faculty, clubs, and industry.",
  },
  {
    type: "Scholarship",
    label: "Scholarships",
    description: "Merit, need-based, and travel grants with open application windows.",
  },
  {
    type: "Technical Event/Conference",
    label: "Conferences & events",
    description: "Conferences, summits, and meetups open to student attendees.",
  },
];

export async function FeatureGrid() {
  const counts = await db.opportunity.groupBy({
    by: ["type"],
    where: { status: "approved", deadline: { gte: new Date() } },
    _count: { _all: true },
  });

  const countByType = new Map(counts.map((row) => [row.type, row._count._all]));

  return (
    <section className="border-b border-rule">
      <div className="container-main grid gap-10 py-16 min-[900px]:grid-cols-[0.8fr_1.4fr] min-[900px]:gap-16 lg:py-20">
        <div className="self-start min-[900px]:sticky min-[900px]:top-28">
          <p className="eyebrow">Index</p>
          <h2 className="section-title mt-3 text-ink">Browse by what you are looking for.</h2>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
            Every listing is classified by type, domain, mode, eligibility, and deadline. The counts
            below are live — not estimates.
          </p>
          <Link
            href="/browse"
            className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss hover:decoration-moss"
          >
            Open the full register
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div>
          {CATEGORY_ROWS.map((row) => {
            const count = countByType.get(row.type) ?? 0;
            return (
              <Link
                key={row.type}
                href={`/browse?type=${encodeURIComponent(row.type)}`}
                className="group grid grid-cols-[1fr_auto] items-baseline gap-5 border-t border-rule py-5 transition-colors last:border-b hover:bg-surface-2/50"
              >
                <div className="min-w-0 pl-1">
                  <h3 className="font-serif text-[1.35rem] leading-snug text-ink transition-colors group-hover:text-moss">
                    {row.label}
                  </h3>
                  <p className="mt-1 text-[13px] leading-5 text-muted">{row.description}</p>
                </div>
                <div className="flex items-baseline gap-1.5 pr-1 text-right">
                  <span className="font-serif text-2xl text-ink">{count}</span>
                  <span className="text-[11px] uppercase tracking-[0.1em] text-muted">open</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
