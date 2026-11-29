"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { FilterSidebar, FilterState } from "@/components/opportunities/FilterSidebar";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { getServerUser } from "@/lib/auth-server";
import { X, Filter } from "lucide-react";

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

  // Initialize filters from URL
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

  // Fetch user
  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  // Fetch opportunities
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
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (error) {
      console.error("Failed to fetch opportunities:", error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, filters]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  // Update URL when filters change
  const updateFilters = (newFilters: Partial<FilterState>) => {
    const updated = { ...filters, ...newFilters, page: 1 };
    setFilters(updated);
    setPagination(prev => ({ ...prev, page: 1 }));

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
    setPagination(prev => ({ ...prev, page: 1 }));
    router.push(pathname, { scroll: false });
  };

  const hasActiveFilters = filters.search || filters.type || filters.tags.length > 0 ||
    filters.mode || filters.location || filters.cost || filters.closingSoon;

  const handleSave = async (opportunityId: string, status: string) => {
    try {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId, status }),
      });
      // Refresh to update saved status
      setOpportunities(prev => prev.map(o =>
        o.id === opportunityId ? { ...o, savedStatus: status } : o
      ));
    } catch (error) {
      console.error("Failed to save:", error);
    }
  };

  const handleRemoveSaved = async (opportunityId: string) => {
    try {
      await fetch(`/api/saved?opportunityId=${opportunityId}`, { method: "DELETE" });
      setOpportunities(prev => prev.map(o =>
        o.id === opportunityId ? { ...o, savedStatus: null } : o
      ));
    } catch (error) {
      console.error("Failed to remove:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Browse Opportunities</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {pagination.total} opportunities found
                {hasActiveFilters && <span className="ml-2 text-primary-600 dark:text-primary-400">(filtered)</span>}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Clear Filters
                </Button>
              )}
              <FilterSidebar
                filters={filters}
                onFiltersChange={updateFilters}
                onClear={clearFilters}
                isOpen={sidebarOpen}
                onToggle={() => setSidebarOpen(!sidebarOpen)}
              />
            </div>
          </div>

          {/* Results */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20" />
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-24" />
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-28" />
                  </div>
                </div>
              ))}
            </div>
          ) : opportunities.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                <Filter className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No opportunities found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Try adjusting your filters or search terms to find more opportunities.
              </p>
              <Button variant="secondary" onClick={clearFilters}>Clear All Filters</Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {opportunities.map(opp => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    onSave={handleSave}
                    onRemoveSaved={handleRemoveSaved}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    disabled={pagination.page === 1}
                  >
                    Previous
                  </Button>
                  <span className="px-4 text-sm text-gray-600 dark:text-gray-400">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    disabled={pagination.page === pagination.totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>}>
      <BrowsePageContent />
    </Suspense>
  );
}