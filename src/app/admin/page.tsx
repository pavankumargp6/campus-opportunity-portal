"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getServerUser } from "@/lib/auth-server";
import { Shield, RefreshCw, Clock, CheckCircle, XCircle, Filter, MoreVertical } from "lucide-react";
import { formatDate, getDeadlineStatus, cn } from "@/lib/utils";

export default function AdminReviewPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [pendingItems, setPendingItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Fetch user
  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => {
        if (data.user?.role !== "ADMIN") {
          window.location.href = "/";
        } else {
          setUser(data.user);
        }
      });
  }, []);

  // Fetch pending items
  useEffect(() => {
    fetch("/api/admin?action=ingestion")
      .then(res => res.json())
      .then(data => {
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
      setPendingItems(prev => prev.filter(item => item.id !== opportunityId));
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
      setPendingItems(prev => prev.filter(item => item.id !== opportunityId));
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
      // Refresh
      fetch("/api/admin?action=ingestion")
        .then(r => r.json())
        .then(d => setPendingItems(d.pending || []));
    } catch (error) {
      console.error("Failed to trigger ingestion:", error);
    }
  };

  if (!user || user.role !== "ADMIN") {
    return null;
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
                <Shield className="w-8 h-8 text-primary-600" />
                Review Queue
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {pendingItems.length} opportunit{pendingItems.length === 1 ? "y" : "ies"} awaiting review
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={handleTriggerIngestion} className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Trigger Ingestion
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{pendingItems.length}</p>
                    <p className="text-sm text-gray-500">Pending Review</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <Filter className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {pendingItems.filter(i => i.source?.type === "scraper").length}
                    </p>
                    <p className="text-sm text-gray-500">From Scrapers</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {pendingItems.filter(i => i.source?.type === "manual").length}
                    </p>
                    <p className="text-sm text-gray-500">Manual Submissions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {pendingItems.filter(i => new Date(i.deadline) < new Date()).length}
                    </p>
                    <p className="text-sm text-gray-500">Expired Deadlines</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Pending Items */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : pendingItems.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Shield className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No pending items</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">All caught up! No opportunities awaiting review.</p>
                <Button onClick={handleTriggerIngestion} className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Trigger Ingestion
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pendingItems.map(item => (
                <OpportunityCard
                  key={item.id}
                  opportunity={{
                    ...item,
                    savedStatus: null,
                    deadlineStatus: getDeadlineStatus(item.deadline),
                  }}
                  showSaveButton={false}
                  compact={false}
                />
              ))}
            </div>
          )}

          {/* Custom Action Buttons for Admin */}
          {!loading && pendingItems.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pendingItems.map(item => (
                <div key={item.id} className="flex items-center gap-2 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">{item.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.organizer}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleApprove(item.id)}
                      disabled={actionLoading === item.id}
                      className="gap-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleReject(item.id)}
                      disabled={actionLoading === item.id}
                      className="gap-1"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}