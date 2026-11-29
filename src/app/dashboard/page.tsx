"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Spinner } from "@/components/ui/Spinner";
import { CalendarView } from "@/components/dashboard/CalendarView";
import { getServerUser } from "@/lib/auth-server";
import { LayoutDashboard, Bookmark, CheckCircle, Heart, XCircle, Calendar, Filter, Plus } from "lucide-react";

const STATUS_TABS = [
  { id: "saved", label: "Saved", icon: Bookmark, color: "text-blue-600" },
  { id: "applied", label: "Applied", icon: CheckCircle, color: "text-green-600" },
  { id: "interested", label: "Interested", icon: Heart, color: "text-purple-600" },
  { id: "dismissed", label: "Dismissed", icon: XCircle, color: "text-gray-600" },
];

export default function DashboardPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [savedItems, setSavedItems] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("saved");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  // Fetch user
  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  // Fetch saved items
  useEffect(() => {
    if (!user) return;
    fetch("/api/saved")
      .then(res => res.json())
      .then(data => {
        setSavedItems(data.grouped || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  const handleRemoveSaved = async (opportunityId: string) => {
    try {
      await fetch(`/api/saved?opportunityId=${opportunityId}`, { method: "DELETE" });
      setSavedItems(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(key => {
          next[key] = next[key].filter(o => o.id !== opportunityId);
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
      setSavedItems(prev => {
        const next = { ...prev };
        // Remove from old status
        Object.keys(next).forEach(key => {
          next[key] = next[key].filter(o => o.id !== opportunityId);
        });
        // Add to new status
        const item = prev[activeTab]?.find(o => o.id === opportunityId);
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
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        <Navbar user={null} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center px-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Sign in to access your dashboard</h1>
            <a href="/login"><Button>Sign In</Button></a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <LayoutDashboard className="w-8 h-8 text-primary-600" />
                My Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {totalSaved} tracked opportunit{totalSaved === 1 ? "y" : "ies"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setViewMode("calendar")} className={viewMode === "calendar" ? "bg-primary-600 text-white" : ""}>
                <Calendar className="w-4 h-4 mr-2" /> Calendar
              </Button>
              <Button variant="secondary" onClick={() => setViewMode("list")} className={viewMode === "list" ? "bg-primary-600 text-white" : ""}>
                <Filter className="w-4 h-4 mr-2" /> List
              </Button>
            </div>
          </div>

          {/* View Modes */}
          {viewMode === "calendar" ? (
            <CalendarView
              items={Object.values(savedItems).flat()}
              onStatusChange={handleStatusChange}
              onRemove={handleRemoveSaved}
            />
          ) : (
            <>
              {/* Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  {STATUS_TABS.map(tab => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="flex items-center justify-center gap-2 data-[state=active]:bg-primary-600 data-[state=active]:text-white"
                    >
                      <tab.icon className={cn("w-4 h-4", tab.color)} />
                      <span>{tab.label}</span>
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-white/20 dark:bg-gray-700">
                        {savedItems[tab.id]?.length || 0}
                      </span>
                    </TabsTrigger>
                  ))}
                </TabsList>

                {STATUS_TABS.map(tab => (
                  <TabsContent key={tab.id} value={tab.id}>
                    {loading ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse space-y-4">
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                          </div>
                        ))}
                      </div>
                    ) : currentItems.length === 0 ? (
                      <div className="text-center py-12">
                        <tab.icon className={cn("w-12 h-12 mx-auto mb-4 opacity-30", tab.color)} />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No {tab.label.toLowerCase()} opportunities</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                          {tab.id === "saved"
                            ? "Save opportunities from the browse page to track them here."
                            : tab.id === "applied"
                            ? "Mark opportunities as Applied when you submit your application."
                            : tab.id === "interested"
                            ? "Mark opportunities as Interested to get reminders and track them."
                            : "Dismissed opportunities are hidden from your feed."}
                        </p>
                        {tab.id !== "dismissed" && (
                          <a href="/browse">
                            <Button className="mt-2"><Plus className="w-4 h-4 mr-2" /> Browse Opportunities</Button>
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {currentItems.map(item => (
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
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

import { cn } from "@/lib/utils";