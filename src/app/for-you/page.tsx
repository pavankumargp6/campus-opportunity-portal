"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function ForYouPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ limit: 20, offset: 0 });
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        if (!data.user) {
          setError("Sign in to see the listings selected for you.");
        }
      })
      .catch(() => setError("Could not load your account."));
  }, []);

  const fetchRecommendations = async (reset = false) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("offset", reset ? "0" : pagination.offset.toString());
      params.set("limit", pagination.limit.toString());

      const response = await fetch(`/api/recommendations?${params.toString()}`);
      const data = await response.json();

      if (response.ok) {
        const newRecs = data.recommendations || [];
        setRecommendations((prev) => (reset ? newRecs : [...prev, ...newRecs]));
        setHasMore(newRecs.length === pagination.limit);
        if (!reset) {
          setPagination((prev) => ({ ...prev, offset: prev.offset + newRecs.length }));
        }
      } else {
        setError(data.error || "Could not load recommendations.");
      }
    } catch {
      setError("Could not load recommendations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRecommendations(true);
    }
  }, [user]);

  const handleSave = async (opportunityId: string, status: string) => {
    try {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId, status }),
      });
      setRecommendations((prev) =>
        prev.map((o) => (o.id === opportunityId ? { ...o, savedStatus: status } : o))
      );
    } catch (error) {
      console.error("Failed to save:", error);
    }
  };

  const handleRemoveSaved = async (opportunityId: string) => {
    try {
      await fetch(`/api/saved?opportunityId=${opportunityId}`, { method: "DELETE" });
      setRecommendations((prev) =>
        prev.map((o) => (o.id === opportunityId ? { ...o, savedStatus: null } : o))
      );
    } catch (error) {
      console.error("Failed to remove:", error);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar user={null} />
        <main className="flex flex-1 items-center">
          <div className="container-main py-16">
            <div className="max-w-xl border-t border-rule pt-8">
              <p className="eyebrow">For you</p>
              <h1 className="display mt-3 text-4xl text-ink">Your list starts with your interests.</h1>
              <p className="mt-4 text-sm leading-6 text-muted">
                Sign in to see listings ranked against your domains, year, preferred types, and
                modes. The same account keeps your saved items and deadlines in one place.
              </p>
              {error && <p className="mt-4 text-[13px] text-rust">{error}</p>}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link href="/login">
                  <Button>Sign in</Button>
                </Link>
                <Link
                  href="/register"
                  className="text-[13px] font-medium text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss"
                >
                  Create a student account
                </Link>
              </div>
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
            <p className="eyebrow">For you</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
              <div>
                <h1 className="display text-4xl text-ink sm:text-5xl">Selected for you</h1>
                <p className="mt-3 text-sm text-muted">
                  Ranked against your interests, year, and preferred modes.
                </p>
              </div>
              <Link
                href="/onboarding"
                className="text-[12px] font-medium text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss"
              >
                Update interests
              </Link>
            </div>
          </header>

          <div className="mt-6 border-l-2 border-moss pl-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
              How this list is ordered
            </h2>
            <p className="mt-1.5 max-w-3xl text-[13px] leading-6 text-muted">
              Tag overlap with your interests, your preferred types, eligibility, deadline urgency,
              and how recently a listing was added. Each entry shows the strongest match so you can
              judge it yourself.
            </p>
          </div>

          {error && (
            <div className="mt-6 border border-rust/40 bg-rust-soft px-4 py-3 text-[13px] text-rust">
              {error}
            </div>
          )}

          <div className="mt-8">
            {loading && recommendations.length === 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="border border-rule bg-surface p-6">
                    <div className="h-3 w-24 animate-pulse bg-surface-2" />
                    <div className="mt-4 h-6 w-4/5 animate-pulse bg-surface-2" />
                    <div className="mt-3 h-3 w-full animate-pulse bg-surface-2" />
                    <div className="mt-2 h-3 w-2/3 animate-pulse bg-surface-2" />
                    <div className="mt-6 h-20 animate-pulse bg-surface-2/60" />
                  </div>
                ))}
              </div>
            ) : recommendations.length === 0 ? (
              <div className="border-t border-rule py-14">
                <h3 className="font-serif text-2xl text-ink">No matches yet.</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                  Add a few interests or widen your preferred modes. The register only includes
                  listings whose deadline has not passed.
                </p>
                <Link href="/onboarding" className="mt-6 inline-block">
                  <Button>Set your interests</Button>
                </Link>
              </div>
            ) : (
              <>
                <div className="grid gap-6 md:grid-cols-2" aria-live="polite">
                  {recommendations.map((opp) => (
                    <OpportunityCard
                      key={opp.id}
                      opportunity={opp}
                      onSave={handleSave}
                      onRemoveSaved={handleRemoveSaved}
                    />
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-10 border-t border-rule pt-6">
                    <Button variant="secondary" onClick={() => fetchRecommendations(false)} disabled={loading}>
                      {loading ? <Spinner size="sm" /> : "Load more listings"}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
