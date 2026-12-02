"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { RefreshCw, CheckCircle, XCircle, ExternalLink, ShieldCheck } from "lucide-react";
import { formatDate, getDeadlineStatus, cn, toDate } from "@/lib/utils";

type PendingItem = {
  id: string;
  title: string;
  description: string;
  type: string;
  organizer: string;
  mode: string;
  location: string | null;
  deadline: Date | string | null;
  url: string;
  source?: { id: string; name: string; type: string } | null;
};

const MODE_LABELS: Record<string, string> = {
  online: "Online",
  offline: "On campus",
  hybrid: "Hybrid",
};

export default function AdminReviewPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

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
    fetch("/api/admin")
      .then((res) => res.json())
      .then((data) => {
        setPendingItems(data.pending || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleApprove = async (opportunityId: string) => {
    setActionLoading(opportunityId);
    try {
      await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve", opportunityId }),
      });
      setPendingItems((prev) => prev.filter((item) => item.id !== opportunityId));
    } catch (error) {
      console.error("Failed to approve:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (opportunityId: string) => {
    const reason = prompt("Reason for rejection (optional):");
    setActionLoading(opportunityId);
    try {
      await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject", opportunityId, reason }),
      });
      setPendingItems((prev) => prev.filter((item) => item.id !== opportunityId));
    } catch (error) {
      console.error("Failed to reject:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleTriggerIngestion = async () => {
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "trigger_ingestion" }),
      });
      const data = await res.json();
      alert(data.message);
      fetch("/api/admin")
        .then((r) => r.json())
        .then((d) => setPendingItems(d.pending || []));
    } catch (error) {
      console.error("Failed to trigger ingestion:", error);
    }
  };

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  const stats = [
    { label: "Pending review", value: pendingItems.length },
    {
      label: "From scrapers",
      value: pendingItems.filter((i) => i.source?.type === "scraper").length,
    },
    {
      label: "Manual submissions",
      value: pendingItems.filter((i) => i.source?.type === "manual").length,
    },
    {
      label: "Expired deadlines",
      value: pendingItems.filter((i) => {
        const deadline = toDate(i.deadline);
        return deadline ? deadline.getTime() < Date.now() : false;
      }).length,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-10 lg:py-14">
          <header className="border-b border-rule pb-8">
            <p className="eyebrow">Staff · Review queue</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
              <div>
                <h1 className="display text-4xl text-ink sm:text-5xl">Review queue</h1>
                <p className="mt-3 text-sm text-muted">
                  {pendingItems.length} {pendingItems.length === 1 ? "listing" : "listings"} awaiting
                  review. Approved listings appear in the public register immediately.
                </p>
              </div>
              <Button variant="secondary" onClick={handleTriggerIngestion} className="gap-2">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Run ingestion
              </Button>
            </div>
          </header>

          <dl className="mt-8 grid grid-cols-2 border-y border-rule md:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  "py-4",
                  index % 2 === 1 && "border-l border-rule pl-4",
                  index >= 2 && "border-t border-rule md:border-t-0",
                  "md:border-l md:pl-4",
                  index === 0 && "md:border-l-0 md:pl-0"
                )}
              >
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-serif text-3xl text-ink">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-10">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-serif text-2xl text-ink">Awaiting review</h2>
              <span className="text-[11px] text-muted">Newest submissions first</span>
            </div>

            {loading ? (
              <div className="mt-4 border-t border-rule">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="border-b border-rule py-5">
                    <div className="h-3 w-28 animate-pulse bg-surface-2" />
                    <div className="mt-3 h-5 w-2/3 animate-pulse bg-surface-2" />
                    <div className="mt-2 h-3 w-1/2 animate-pulse bg-surface-2" />
                  </div>
                ))}
              </div>
            ) : pendingItems.length === 0 ? (
              <div className="mt-4 border border-rule bg-surface px-6 py-14 text-center">
                <ShieldCheck className="mx-auto h-8 w-8 text-muted" aria-hidden="true" />
                <h3 className="mt-3 font-serif text-2xl text-ink">Nothing is waiting.</h3>
                <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-muted">
                  Every submitted listing has been reviewed. Run ingestion to check the monitored
                  sources for new opportunities.
                </p>
                <Button onClick={handleTriggerIngestion} className="mt-5 gap-2">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Run ingestion
                </Button>
              </div>
            ) : (
              <ul className="mt-4 border-t border-rule">
                {pendingItems.map((item) => {
                  const deadline = toDate(item.deadline);
                  const deadlineStatus = getDeadlineStatus(deadline);
                  return (
                    <li
                      key={item.id}
                      className="grid gap-5 border-b border-rule py-5 md:grid-cols-[1fr_auto] md:gap-8"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                          <Badge variant="type" value={item.type} />
                          <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                            {MODE_LABELS[item.mode] ?? item.mode}
                          </span>
                          <span className="text-rule-strong" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[11px] text-muted">
                            Deadline{" "}
                            <span
                              className={cn(
                                deadlineStatus.variant === "destructive" ? "text-rust" : "text-ink-soft"
                              )}
                            >
                              {formatDate(deadline)}
                            </span>
                          </span>
                          {item.source && (
                            <>
                              <span className="text-rule-strong" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-[11px] text-muted">
                                via {item.source.name}
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-2 font-serif text-xl leading-snug text-ink">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[12px] text-muted">
                          {item.organizer}
                          {item.location ? ` · ${item.location}` : ""}
                        </p>
                        {item.description && (
                          <p className="mt-2 line-clamp-2 max-w-2xl text-[13px] leading-6 text-ink-soft">
                            {item.description}
                          </p>
                        )}
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-soft transition-colors hover:text-moss"
                        >
                          Official page
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>

                      <div className="flex items-start gap-2 md:flex-col">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(item.id)}
                          disabled={actionLoading === item.id}
                          className="gap-1.5"
                        >
                          <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleReject(item.id)}
                          disabled={actionLoading === item.id}
                          className="gap-1.5"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Reject
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
