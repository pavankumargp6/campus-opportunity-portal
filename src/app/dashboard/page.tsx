"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { CalendarView } from "@/components/dashboard/CalendarView";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

const STATUS_TABS = [
  { id: "saved", label: "Saved" },
  { id: "applied", label: "Applied" },
  { id: "interested", label: "Interested" },
  { id: "dismissed", label: "Dismissed" },
];

const EMPTY_COPY: Record<string, string> = {
  saved: "Save a listing from the register and it will appear here with its deadline.",
  applied: "Mark a listing as Applied once you have submitted your application.",
  interested: "Mark a listing as Interested to keep an eye on it before you decide.",
  dismissed: "Listings you dismiss are hidden from your recommendations.",
};

export default function DashboardPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [savedItems, setSavedItems] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("saved");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch("/api/saved")
      .then((res) => res.json())
      .then((data) => {
        setSavedItems(data.grouped || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  const handleRemoveSaved = async (opportunityId: string) => {
    try {
      await fetch(`/api/saved?opportunityId=${opportunityId}`, { method: "DELETE" });
      setSavedItems((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          next[key] = next[key].filter((o) => o.id !== opportunityId);
        });
        return next;
      });
    } catch (error) {
      console.error("Failed to remove:", error);
    }
  };

  const handleStatusChange = async (opportunityId: string, newStatus: string) => {
    try {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId, status: newStatus }),
      });
      setSavedItems((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          next[key] = next[key].filter((o) => o.id !== opportunityId);
        });
        const item = prev[activeTab]?.find((o) => o.id === opportunityId);
        if (item) {
          next[newStatus] = [...(next[newStatus] || []), { ...item, status: newStatus }];
        }
        return next;
      });
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const currentItems = savedItems[activeTab] || [];
  const totalSaved = Object.values(savedItems).flat().length;

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar user={null} />
        <main className="flex flex-1 items-center">
          <div className="container-main py-16">
            <div className="max-w-xl border-t border-rule pt-8">
              <p className="eyebrow">Your file</p>
              <h1 className="display mt-3 text-4xl text-ink">Sign in to open your dashboard.</h1>
              <p className="mt-4 text-sm leading-6 text-muted">
                Your saved listings, applications, and calendar are kept against your account.
              </p>
              <Link href="/login" className="mt-7 inline-block">
                <Button>Sign in</Button>
              </Link>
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
            <p className="eyebrow">Your file</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
              <div>
                <h1 className="display text-4xl text-ink sm:text-5xl">Tracked opportunities</h1>
                <p className="mt-3 text-sm text-muted">
                  {totalSaved} {totalSaved === 1 ? "listing" : "listings"} on file
                </p>
              </div>
              <div className="flex items-center border border-rule" role="group" aria-label="View">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-pressed={viewMode === "list"}
                  className={cn(
                    "px-3 py-1.5 text-[12px] font-medium transition-colors",
                    viewMode === "list" ? "bg-surface-2 text-ink" : "text-muted hover:text-ink"
                  )}
                >
                  List
                </button>
                <span className="h-4 w-px bg-rule" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setViewMode("calendar")}
                  aria-pressed={viewMode === "calendar"}
                  className={cn(
                    "px-3 py-1.5 text-[12px] font-medium transition-colors",
                    viewMode === "calendar" ? "bg-surface-2 text-ink" : "text-muted hover:text-ink"
                  )}
                >
                  Calendar
                </button>
              </div>
            </div>
          </header>

          <div className="mt-8">
            {viewMode === "calendar" ? (
              <CalendarView
                items={Object.values(savedItems).flat()}
                onStatusChange={handleStatusChange}
                onRemove={handleRemoveSaved}
              />
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList>
                  {STATUS_TABS.map((tab) => (
                    <TabsTrigger key={tab.id} value={tab.id}>
                      {tab.label}
                      <span className="text-[11px] text-muted">
                        {savedItems[tab.id]?.length || 0}
                      </span>
                    </TabsTrigger>
                  ))}
                </TabsList>

                {STATUS_TABS.map((tab) => (
                  <TabsContent key={tab.id} value={tab.id}>
                    {loading ? (
                      <div className="grid gap-6 md:grid-cols-2">
                        {[1, 2].map((i) => (
                          <div key={i} className="border border-rule bg-surface p-6">
                            <div className="h-3 w-24 animate-pulse bg-surface-2" />
                            <div className="mt-4 h-6 w-4/5 animate-pulse bg-surface-2" />
                            <div className="mt-6 h-20 animate-pulse bg-surface-2/60" />
                          </div>
                        ))}
                      </div>
                    ) : currentItems.length === 0 ? (
                      <div className="border-t border-rule py-12">
                        <h3 className="font-serif text-2xl text-ink">
                          No {tab.label.toLowerCase()} listings yet.
                        </h3>
                        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                          {EMPTY_COPY[tab.id]}
                        </p>
                        {tab.id !== "dismissed" && (
                          <Link href="/browse" className="mt-6 inline-block">
                            <Button variant="secondary">
                              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                              Browse the register
                            </Button>
                          </Link>
                        )}
                      </div>
                    ) : (
                      <div className="grid gap-6 md:grid-cols-2">
                        {currentItems.map((item) => (
                          <OpportunityCard
                            key={item.id}
                            opportunity={item.opportunity}
                            onSave={handleStatusChange}
                            onRemoveSaved={handleRemoveSaved}
                            showSaveButton={false}
                          />
                        ))}
                      </div>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
