"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Database, RefreshCw, AlertCircle, CheckCircle, Clock, Wifi, WifiOff } from "lucide-react";
import { relativeTime, cn } from "@/lib/utils";

type Source = {
  id: string;
  name: string;
  type: string;
  config: string | null;
  enabled: boolean;
  lastRunAt: string | null;
  lastStatus: string | null;
  lastErrorMessage: string | null;
};

const SOURCE_TYPE_LABELS: Record<string, string> = {
  api: "API",
  rss: "RSS feed",
  scraper: "Scraper",
  manual: "Manual",
};

function SourceIcon({ type, enabled }: { type: string; enabled: boolean }) {
  const Icon = type === "api" || type === "manual" ? Database : Wifi;
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center border",
        enabled ? "border-moss bg-moss-soft text-moss" : "border-rule bg-surface-2 text-muted"
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

export default function AdminSourcesPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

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
    fetch("/api/admin?action=ingestion")
      .then((res) => res.json())
      .then((data) => {
        setSources(data.sources || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleRunAll = async () => {
    setRunning(true);
    try {
      await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "trigger" }),
      });
      const refreshed = await fetch("/api/admin?action=ingestion").then((r) => r.json());
      setSources(refreshed.sources || []);
    } catch (error) {
      console.error("Failed to run ingestion:", error);
    } finally {
      setRunning(false);
    }
  };

  if (!user || user.role !== "ADMIN") return null;

  const statusBadge = (status: string | null) => {
    if (!status) return <Badge variant="default">Never run</Badge>;
    switch (status) {
      case "success":
        return (
          <Badge variant="status" value="approved">
            <CheckCircle className="mr-1 h-3 w-3" aria-hidden="true" /> Success
          </Badge>
        );
      case "error":
        return (
          <Badge variant="status" value="rejected">
            <AlertCircle className="mr-1 h-3 w-3" aria-hidden="true" /> Error
          </Badge>
        );
      case "running":
        return (
          <Badge variant="status" value="pending">
            <Clock className="mr-1 h-3 w-3 animate-spin" aria-hidden="true" /> Running
          </Badge>
        );
      case "partial":
        return (
          <Badge variant="status" value="interested">
            Partial
          </Badge>
        );
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-10 lg:py-14">
          <header className="border-b border-rule pb-8">
            <p className="eyebrow">Staff · Ingestion</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
              <div>
                <h1 className="display text-4xl text-ink sm:text-5xl">Sources</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                  The feeds and scrapers the register monitors. Running ingestion pulls new listings
                  into the review queue; nothing is published without approval.
                </p>
              </div>
              <Button onClick={handleRunAll} className="gap-2" disabled={running}>
                <RefreshCw className={cn("h-4 w-4", running && "animate-spin")} aria-hidden="true" />
                {running ? "Running…" : "Run all sources"}
              </Button>
            </div>
          </header>

          {loading ? (
            <div className="mt-8 border-t border-rule">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border-b border-rule py-5">
                  <div className="flex items-center gap-4">
                    <div className="h-9 w-9 animate-pulse bg-surface-2" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/3 animate-pulse bg-surface-2" />
                      <div className="h-3 w-1/2 animate-pulse bg-surface-2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : sources.length === 0 ? (
            <div className="mt-8 border border-rule bg-surface px-6 py-14 text-center">
              <Database className="mx-auto h-8 w-8 text-muted" aria-hidden="true" />
              <h2 className="mt-3 font-serif text-2xl text-ink">No sources configured</h2>
              <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-muted">
                Source configuration is managed in the deployment environment. Once a source is
                configured, it will appear here with its last run status.
              </p>
            </div>
          ) : (
            <ul className="mt-8 border-t border-rule">
              {sources.map((source) => (
                <li key={source.id} className="border-b border-rule py-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <SourceIcon type={source.type} enabled={source.enabled} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-serif text-xl text-ink">{source.name}</h2>
                          <Badge variant="default">
                            {SOURCE_TYPE_LABELS[source.type] || source.type}
                          </Badge>
                          {source.enabled ? (
                            <Badge variant="status" value="approved">
                              <Wifi className="mr-1 h-3 w-3" aria-hidden="true" /> Enabled
                            </Badge>
                          ) : (
                            <Badge variant="status" value="dismissed">
                              <WifiOff className="mr-1 h-3 w-3" aria-hidden="true" /> Disabled
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 truncate font-mono text-[11px] text-muted">
                          {source.config || "No configuration recorded"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:justify-end">
                      <div className="text-[11px] text-muted">
                        Last run{" "}
                        <span className="text-ink-soft">
                          {source.lastRunAt ? relativeTime(source.lastRunAt) : "never"}
                        </span>
                      </div>
                      {statusBadge(source.lastStatus)}
                    </div>
                  </div>

                  {source.lastErrorMessage && (
                    <div className="mt-4 border-l-2 border-rust bg-rust-soft px-3 py-2">
                      <p className="flex items-start gap-2 text-[12px] leading-5 text-rust">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Last error: {source.lastErrorMessage}
                      </p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-6 max-w-2xl text-[12px] leading-5 text-muted">
            Source records are read-only here. Adding, editing, or disabling a source requires a
            configuration change in the deployment environment.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
