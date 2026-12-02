"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Badge } from "@/components/ui/Badge";
import { formatDate, toDate } from "@/lib/utils";

type TypeCount = { type: string; count: number };
type StatusCount = { status: string; count: number };
type TagCount = { tag: string; count: number };
type ActivityItem = {
  id: string;
  title: string;
  type: string;
  status: string;
  viewsCount: number;
  savesCount: number;
  createdAt: string;
};

type Analytics = {
  totalOpportunities?: number;
  totalUsers?: number;
  totalSaves?: number;
  byType?: TypeCount[];
  byStatus?: StatusCount[];
  topTags?: TagCount[];
  recentActivity?: ActivityItem[];
};

const STATUS_BAR: Record<string, string> = {
  approved: "bg-moss",
  pending: "bg-gold",
  rejected: "bg-rust",
};

export default function AdminAnalyticsPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user?.role !== "ADMIN") {
          window.location.href = "/";
        } else {
          setUser(data.user);
        }
      });
  }, []);

  useEffect(() => {
    fetch("/api/admin?action=analytics")
      .then((res) => res.json())
      .then((data) => {
        setAnalytics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (!user || user.role !== "ADMIN") return null;

  const total = analytics?.totalOpportunities || 0;
  const addedThisMonth =
    analytics?.recentActivity?.filter(
      (a) => new Date(a.createdAt) > new Date(Date.now() - 30 * 86400000)
    ).length || 0;

  const metrics = [
    { label: "Total listings", value: analytics?.totalOpportunities || 0 },
    { label: "Student accounts", value: analytics?.totalUsers || 0 },
    { label: "Saves", value: analytics?.totalSaves || 0 },
    { label: "Added this month", value: addedThisMonth },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar user={user} />
        <main className="flex-1">
          <div className="container-main py-10 lg:py-14">
            <div className="h-3 w-24 animate-pulse bg-surface-2" />
            <div className="mt-3 h-10 w-64 animate-pulse bg-surface-2" />
            <div className="mt-8 grid grid-cols-2 border-y border-rule md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="py-4 md:border-l md:border-rule md:pl-4">
                  <div className="h-3 w-20 animate-pulse bg-surface-2" />
                  <div className="mt-2 h-8 w-16 animate-pulse bg-surface-2" />
                </div>
              ))}
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-64 animate-pulse bg-surface-2/60" />
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-10 lg:py-14">
          <header className="border-b border-rule pb-8">
            <p className="eyebrow">Staff · Analytics</p>
            <h1 className="display mt-2 text-4xl text-ink sm:text-5xl">Analytics</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
              What the register contains and how students are using it. Figures are read directly
              from the live database.
            </p>
          </header>

          <dl className="mt-8 grid grid-cols-2 border-y border-rule md:grid-cols-4">
            {metrics.map((metric, index) => (
              <div
                key={metric.label}
                className={
                  "py-4 " +
                  (index % 2 === 1 ? "border-l border-rule pl-4 " : "") +
                  (index >= 2 ? "border-t border-rule md:border-t-0 " : "") +
                  (index > 0 ? "md:border-l md:border-rule md:pl-4 " : "")
                }
              >
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {metric.label}
                </dt>
                <dd className="mt-1 font-serif text-3xl text-ink">
                  {metric.value.toLocaleString()}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section>
              <h2 className="font-serif text-2xl text-ink">Listings by type</h2>
              <p className="mt-1 text-[12px] text-muted">Across every status, including archived.</p>
              <div className="mt-4 border-t border-rule">
                {analytics?.byType?.length ? (
                  analytics.byType.map((item) => (
                    <div key={item.type} className="border-b border-rule py-3">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-[13px] text-ink-soft">{item.type}</span>
                        <span className="font-mono text-[11px] text-muted">{item.count}</span>
                      </div>
                      <div className="mt-2 h-1 bg-surface-2">
                        <div
                          className="h-full bg-moss"
                          style={{ width: `${total ? (item.count / total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="border-b border-rule py-6 text-[13px] text-muted">
                    No listing data yet.
                  </p>
                )}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl text-ink">Listings by status</h2>
              <p className="mt-1 text-[12px] text-muted">
                Pending items are waiting in the review queue.
              </p>
              <div className="mt-4 border-t border-rule">
                {analytics?.byStatus?.length ? (
                  analytics.byStatus.map((item) => (
                    <div key={item.status} className="border-b border-rule py-3">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-[13px] capitalize text-ink-soft">{item.status}</span>
                        <span className="font-mono text-[11px] text-muted">{item.count}</span>
                      </div>
                      <div className="mt-2 h-1 bg-surface-2">
                        <div
                          className={"h-full " + (STATUS_BAR[item.status] || "bg-rule-strong")}
                          style={{ width: `${total ? (item.count / total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="border-b border-rule py-6 text-[13px] text-muted">
                    No status data yet.
                  </p>
                )}
              </div>
            </section>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section>
              <h2 className="font-serif text-2xl text-ink">Top domains</h2>
              <p className="mt-1 text-[12px] text-muted">Most common tags across all listings.</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {analytics?.topTags?.length ? (
                  analytics.topTags.slice(0, 15).map((item) => (
                    <Badge key={item.tag} variant="tag" value={item.tag} className="gap-1.5">
                      {item.tag}
                      <span className="text-muted">{item.count}</span>
                    </Badge>
                  ))
                ) : (
                  <p className="text-[13px] text-muted">No tags recorded yet.</p>
                )}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl text-ink">Recent activity</h2>
              <p className="mt-1 text-[12px] text-muted">The ten most recently added listings.</p>
              <ul className="mt-4 border-t border-rule">
                {analytics?.recentActivity?.slice(0, 10).map((item) => (
                  <li
                    key={item.id}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-rule py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink">{item.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted">
                        <span>{item.type}</span>
                        <span className="text-rule-strong" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.viewsCount} views</span>
                        <span className="text-rule-strong" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.savesCount} saves</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="status" value={item.status} className="capitalize">
                        {item.status}
                      </Badge>
                      <span className="text-[11px] text-muted">
                        {formatDate(toDate(item.createdAt), "d MMM")}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
