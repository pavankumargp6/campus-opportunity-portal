"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { getServerUser } from "@/lib/auth-server";
import { BarChart3, TrendingUp, Users, Eye, Bookmark, Award, Calendar, Filter, Download } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminAnalyticsPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  // Fetch analytics
  useEffect(() => {
    fetch("/api/admin?action=analytics")
      .then(res => res.json())
      .then(data => {
        setAnalytics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      const res = await fetch("/api/admin/export");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `analytics-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  if (!user || user.role !== "ADMIN") return null;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        <Navbar user={user} />
        <main className="flex-1">
          <div className="container-main py-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-2" />
                    <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="animate-pulse"><CardContent className="p-6 h-80"><div className="h-full bg-gray-200 dark:bg-gray-700 rounded" /></CardContent></Card>
              <Card className="animate-pulse"><CardContent className="p-6 h-80"><div className="h-full bg-gray-200 dark:bg-gray-700 rounded" /></CardContent></Card>
            </div>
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-primary-600" />
                Analytics Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Platform insights and opportunity metrics</p>
            </div>
            <Button variant="secondary" onClick={handleExport} className="gap-2">
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              icon={Eye}
              label="Total Opportunities"
              value={analytics?.totalOpportunities || 0}
              iconColor="text-blue-600 bg-blue-100"
            />
            <MetricCard
              icon={Users}
              label="Total Users"
              value={analytics?.totalUsers || 0}
              iconColor="text-green-600 bg-green-100"
            />
            <MetricCard
              icon={Bookmark}
              label="Total Saves"
              value={analytics?.totalSaves || 0}
              iconColor="text-purple-600 bg-purple-100"
            />
            <MetricCard
              icon={Award}
              label="Opportunities This Month"
              value={analytics?.recentActivity?.filter((a: any) => new Date(a.createdAt) > new Date(Date.now() - 30 * 86400000)).length || 0}
              iconColor="text-amber-600 bg-amber-100"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">Opportunities by Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.byType?.map((item: any) => (
                    <div key={item.type} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{item.type}</span>
                        <span className="text-gray-500">{item._count}</span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-600 rounded-full transition-all"
                          style={{ width: `${analytics.totalOpportunities ? (item._count / analytics.totalOpportunities) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">Opportunities by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.byStatus?.map((item: any) => (
                    <div key={item.status} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium capitalize">{item.status}</span>
                        <span className="text-gray-500">{item._count}</span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            item.status === "approved" && "bg-green-600",
                            item.status === "pending" && "bg-yellow-600",
                            item.status === "rejected" && "bg-red-600"
                          )}
                          style={{ width: `${analytics.totalOpportunities ? (item._count / analytics.totalOpportunities) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Tags & Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">Top Domain Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {analytics?.topTags?.slice(0, 15).map((item: any) => (
                    <Badge key={item.tag} variant="tag" value={item.tag} className="px-3 py-1.5 gap-1">
                      {item.tag}
                      <span className="bg-white/20 dark:bg-black/20 px-2 py-0.5 rounded text-xs">{item.count}</span>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {analytics?.recentActivity?.slice(0, 10).map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Badge variant="type" value={item.type} className="text-xs" />
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{item.title}</p>
                          <p className="text-xs text-gray-500">{item.type} • {item.status}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>{item.viewsCount} views</span>
                        <span>{item.savesCount} saves</span>
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, iconColor }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  iconColor: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", iconColor)}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}