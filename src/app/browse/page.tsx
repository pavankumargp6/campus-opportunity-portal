"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { FilterSidebar, FilterState } from "@/components/opportunities/FilterSidebar";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

const DEFAULT_FILTERS: FilterState = {
  search: "",
  type: "",
  tags: [],
  mode: "",
  location: "",
  cost: "",
  closingSoon: false,
  sort: "relevance",
};

function BrowsePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const initialFilters: FilterState = {
      search: searchParams.get("search") || "",
      type: searchParams.get("type") || "",
      tags: searchParams.get("tags")?.split(",").filter(Boolean) || [],
      mode: searchParams.get("mode") || "",
      location: searchParams.get("location") || "",
      cost: searchParams.get("cost") || "",
      closingSoon: searchParams.get("closingSoon") === "true",
      sort: searchParams.get("sort") || "relevance",
    };
    setFilters(initialFilters);
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", pagination.page.toString());
      params.set("limit", pagination.limit.toString());
      if (filters.search) params.set("search", filters.search);
      if (filters.type) params.set("type", filters.type);
      if (filters.tags.length > 0) params.set("tags", filters.tags.join(","));
      if (filters.mode) params.set("mode", filters.mode);
      if (filters.location) params.set("location", filters.location);
      if (filters.cost) params.set("cost", filters.cost);
      if (filters.closingSoon) params.set("closingSoon", "true");
      params.set("sort", filters.sort);

      const response = await fetch(`/api/opportunities?${params.toString()}`);
      const data = await response.json();
      setOpportunities(data.opportunities || []);
      setPagination((prev) => ({ ...prev, ...data.pagination }));
    } catch (error) {
      console.error("Failed to fetch opportunities:", error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, filters]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const updateFilters = (newFilters: Partial<FilterState>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    setPagination((prev) => ({ ...prev, page: 1 }));

    const params = new URLSearchParams();
    Object.entries(updated).forEach(([key, value]) => {
      if (key === "tags") {
        const tagArray = value as string[];
        if (tagArray.length > 0) params.set(key, tagArray.join(","));
      } else if (value !== "" && value !== false && value !== null) {
        params.set(key, String(value));
      }
    });
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPagination((prev) => ({ ...prev, page: 1 }));
    router.push(pathname, { scroll: false });
  };

  const hasActiveFilters =
    filters.search ||
    filters.type ||
    filters.tags.length > 0 ||
    filters.mode ||
    filters.location ||
    filters.cost ||
    filters.closingSoon;

  const handleSave = async (opportunityId: string, status: string) => {
    try {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId, status }),
      });
      setOpportunities((prev) =>
        prev.map((o) => (o.id === opportunityId ? { ...o, savedStatus: status } : o))
      );
    } catch (error) {
      console.error("Failed to save:", error);
    }
  };

  const handleRemoveSaved = async (opportunityId: string) => {
    try {
      await fetch(`/api/saved?opportunityId=${opportunityId}`, { method: "DELETE" });
      setOpportunities((prev) =>
        prev.map((o) => (o.id === opportunityId ? { ...o, savedStatus: null } : o))
      );
    } catch (error) {
      console.error("Failed to remove:", error);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-10 lg:py-14">
          <header className="border-b border-rule pb-8">
            <p className="eyebrow">Registry</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-6">
              <div>
                <h1 className="display text-4xl text-ink sm:text-5xl">Browse the register</h1>
                <p className="mt-3 text-sm text-muted" aria-live="polite">
                  {pagination.total} open {pagination.total === 1 ? "listing" : "listings"}
                  {hasActiveFilters ? " matching your filters" : ""}
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[12px] font-medium text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </header>

          <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr] xl:gap-14">
            <FilterSidebar
              filters={filters}
              onFiltersChange={updateFilters}
              onClear={clearFilters}
              isOpen={sidebarOpen}
              onToggle={() => setSidebarOpen(!sidebarOpen)}
            />

            <div>
              {loading ? (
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
              ) : opportunities.length === 0 ? (
                <div className="border-t border-rule py-16">
                  <h3 className="font-serif text-2xl text-ink">Nothing matches those filters.</h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                    Try removing a domain or widening the location. The register only shows listings
                    whose deadline has not passed.
                  </p>
                  <Button variant="secondary" className="mt-6" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid gap-6 md:grid-cols-2">
                    {opportunities.map((opp) => (
                      <OpportunityCard
                        key={opp.id}
                        opportunity={opp}
                        onSave={handleSave}
                        onRemoveSaved={handleRemoveSaved}
                      />
                    ))}
                  </div>

                  {pagination.totalPages > 1 && (
                    <nav
                      className="mt-10 flex items-center justify-between border-t border-rule pt-5"
                      aria-label="Pagination"
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                        disabled={pagination.page === 1}
                      >
                        Previous
                      </Button>
                      <span className="text-[12px] text-muted">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                        disabled={pagination.page === pagination.totalPages}
                      >
                        Next
                      </Button>
                    </nav>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner size="lg" />
        </div>
      }
    >
      <BrowsePageContent />
    </Suspense>
  );
}
