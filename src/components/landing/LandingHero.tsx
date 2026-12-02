import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { formatDate, getDeadlineStatus, toDate } from "@/lib/utils";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type ClosingItem = {
  id: string;
  title: string;
  type: string;
  organizer: string;
  deadline: Date | string | null;
};

export function LandingHero({
  openListings,
  closingThisWeek,
  sourcesMonitored,
  closing,
}: {
  openListings: number;
  closingThisWeek: number;
  sourcesMonitored: number;
  closing: ClosingItem[];
}) {
  return (
    <section className="border-b border-rule">
      <div className="container-main grid gap-14 py-14 min-[900px]:grid-cols-[1.35fr_0.9fr] min-[900px]:gap-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="eyebrow">Office of Student Affairs · Opportunity register</p>

          <h1 className="display mt-5 text-[clamp(2.6rem,6vw,4.4rem)] text-ink">
            Everything worth applying to, in one register.
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-7 text-muted">
            Hackathons, internships, coding contests, workshops and scholarships, reviewed by the
            office and updated each day. Save what interests you — the deadlines stay in one place.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href="/browse">
              <Button size="lg" className="gap-2">
                Browse the register
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link
              href="/for-you"
              className="text-[13px] font-medium text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss hover:decoration-moss"
            >
              How selection works
            </Link>
          </div>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-rule pt-6">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Open listings
              </dt>
              <dd className="mt-1 font-serif text-3xl text-ink">{openListings}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Closing this week
              </dt>
              <dd className="mt-1 font-serif text-3xl text-rust">{closingThisWeek}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Sources monitored
              </dt>
              <dd className="mt-1 font-serif text-3xl text-ink">{sourcesMonitored}</dd>
            </div>
          </dl>
        </div>

        <aside className="self-start border border-rule bg-surface">
          <div className="flex items-baseline justify-between border-b border-rule px-5 py-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
              Closing this week
            </h2>
            <span className="text-[11px] text-muted">Next deadlines</span>
          </div>

          {closing.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted">
              No deadlines in the next seven days. The full register is still open.
            </p>
          ) : (
            <ul>
              {closing.map((item) => {
                const deadline = toDate(item.deadline);
                const status = getDeadlineStatus(deadline);
                return (
                  <li key={item.id} className="border-b border-rule last:border-b-0">
                    <Link
                      href={`/opportunities/${item.id}`}
                      className="group grid grid-cols-[3.2rem_1fr_auto] gap-4 px-5 py-5 transition-colors hover:bg-surface-2"
                    >
                      <div className="border-r border-rule pr-3">
                        <span className="block font-serif text-2xl leading-none text-ink">
                          {deadline ? formatDate(deadline, "d") : "—"}
                        </span>
                        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                          {deadline ? formatDate(deadline, "MMM") : "TBA"}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-rust">
                          {item.type}
                        </p>
                        <h3 className="mt-1 line-clamp-2 font-serif text-[17px] leading-snug text-ink group-hover:underline group-hover:decoration-rule-strong group-hover:underline-offset-4">
                          {item.title}
                        </h3>
                        <p className="mt-1 truncate text-[11px] text-muted">{item.organizer}</p>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <span className="text-[11px] text-muted">{status.label}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-moss"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="border-t border-rule px-5 py-3">
            <Link
              href="/browse?sort=deadline"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-soft transition-colors hover:text-moss"
            >
              See every deadline
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
