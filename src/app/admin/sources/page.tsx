"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select, SelectOption } from "@/components/ui/Select";
import { getServerUser } from "@/lib/auth-server";
import { Database, RefreshCw, Play, Pause, ToggleLeft, ToggleRight, Trash2, Edit, Plus, AlertCircle, CheckCircle, Clock, Wifi, WifiOff } from "lucide-react";
import { formatDate, relativeTime, cn } from "@/lib/utils";

export default function AdminSourcesPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSource, setNewSource] = useState({
    name: "",
    type: "scraper",
    config: "",
  });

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

  // Fetch sources
  useEffect(() => {
    fetch("/api/admin?action=ingestion")
      .then(res => res.json())
      .then(data => {
        setSources(data.sources || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleToggle = async (source: any) => {
    setActionLoading(source.id);
    try {
      // In a real app, this would call an API to toggle the source
      setSources(prev => prev.map(s =>
        s.id === source.id ? { ...s, enabled: !s.enabled } : s
      ));
    } finally {
      setActionLoading(null);
    }
  };

  const handleRun = async (sourceId: string) => {
    setActionLoading(sourceId);
    try {
      // Trigger ingestion for specific source
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "trigger" }),
      });
      alert("Ingestion triggered for all sources");
    } catch (error) {
      console.error("Failed to run:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreate = async () => {
    setActionLoading("create");
    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", ...newSource }),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setNewSource({ name: "", type: "scraper", config: "" });
        // Refresh
        fetch("/api/admin?action=ingestion")
          .then(r => r.json())
          .then(d => setSources(d.sources || []));
      }
    } catch (error) {
      console.error("Failed to create:", error);
    } finally {
      setActionLoading(null);
    }
  };

  if (!user || user.role !== "ADMIN") return null;

  const sourceTypeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    api: Database,
    rss: Wifi,
    scraper: Wifi,
    manual: Database,
  };

  const sourceTypeLabels: Record<string, string> = {
    api: "API",
    rss: "RSS Feed",
    scraper: "Scraper",
    manual: "Manual",
  };

  const statusBadge = (status: string | undefined) => {
    if (!status) return <Badge variant="default">Unknown</Badge>;
    switch (status) {
      case "success": return <Badge variant="status" value="approved"><CheckCircle className="w-3 h-3 mr-1" /> Success</Badge>;
      case "error": return <Badge variant="status" value="rejected"><AlertCircle className="w-3 h-3 mr-1" /> Error</Badge>;
      case "running": return <Badge variant="status" value="pending"><Clock className="w-3 h-3 mr-1 animate-spin" /> Running</Badge>;
      case "partial": return <Badge variant="status" value="interested">Partial</Badge>;
      default: return <Badge variant="default">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <Database className="w-8 h-8 text-primary-600" />
                Source Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Configure and monitor data ingestion sources
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => handleRun("all")} className="gap-2" disabled={!!actionLoading}>
                <RefreshCw className="w-4 h-4" />
                Run All Sources
              </Button>
              <Button variant="secondary" onClick={() => setShowCreateModal(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Source
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {sources.map(source => {
                const Icon = sourceTypeIcons[source.type] || Database;
                return (
                  <Card key={source.id}>
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center",
                            source.enabled ? "bg-primary-100 dark:bg-primary-900/30" : "bg-gray-100 dark:bg-gray-800"
                          )}>
                            <Icon className={cn("w-6 h-6", source.enabled ? "text-primary-600" : "text-gray-400")} />
                          </div>
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-gray-900 dark:text-white">{source.name}</h3>
                              <Badge variant="default">{sourceTypeLabels[source.type] || source.type}</Badge>
                              {source.enabled ? (
                                <Badge variant="status" value="approved"><Wifi className="w-3 h-3 mr-1" /> Enabled</Badge>
                              ) : (
                                <Badge variant="status" value="dismissed"><WifiOff className="w-3 h-3 mr-1" /> Disabled</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-mono text-xs">{source.config || "No config"}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 sm:ml-auto">
                          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <span>Last run:</span>
                            {source.lastRunAt ? (
                              <span className="font-mono">{relativeTime(source.lastRunAt)}</span>
                            ) : (
                              <span className="text-gray-400">Never</span>
                            )}
                          </div>
                          {statusBadge(source.lastStatus)}
                          <div className="flex items-center gap-2">
                            <Button
                              variant={source.enabled ? "secondary" : "primary"}
                              size="sm"
                              onClick={() => handleToggle(source)}
                              disabled={actionLoading === source.id}
                              className="gap-1"
                            >
                              {source.enabled ? (
                                <>
                                  <Pause className="w-4 h-4" /> Disable
                                </>
                              ) : (
                                <>
                                  <Play className="w-4 h-4" /> Enable
                                </>
                              )}
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleRun(source.id)} disabled={!!actionLoading}>
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => { /* Edit */ }} disabled={!!actionLoading}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700" onClick={() => { /* Delete */ }} disabled={!!actionLoading}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {source.lastErrorMessage && (
                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                          <p className="text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Last Error: {source.lastErrorMessage}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              {sources.length === 0 && (
                <Card>
                  <CardContent className="py-16 text-center">
                    <Database className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No sources configured</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">Add your first data source to start ingesting opportunities.</p>
                    <Button onClick={() => setShowCreateModal(true)} className="gap-2">
                      <Plus className="w-4 h-4" />
                      Add Source
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Create Source Modal */}
          {showCreateModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowCreateModal(false)}>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
                <h3 className="font-semibold mb-4">Add New Source</h3>
                <div className="space-y-4">
                  <Input
                    label="Source Name"
                    placeholder="e.g., Devpost Hackathons"
                    value={newSource.name}
                    onChange={e => setNewSource(prev => ({ ...prev, name: e.target.value }))}
                  />
                  <Select
                    label="Type"
                    options={[
                      { value: "scraper", label: "Scraper" },
                      { value: "api", label: "API" },
                      { value: "rss", label: "RSS Feed" },
                      { value: "manual", label: "Manual" },
                    ]}
                    value={newSource.type}
                    onChange={e => setNewSource(prev => ({ ...prev, type: e.target.value }))}
                  />
                  <Input
                    label="Config (JSON or URL)"
                    placeholder='{"url": "https://example.com"} or https://example.com/feed.xml'
                    value={newSource.config}
                    onChange={e => setNewSource(prev => ({ ...prev, config: e.target.value }))}
                    helperText="JSON config for API/scraper, or URL for RSS"
                  />
                </div>
                <div className="flex gap-3 mt-6">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                  <Button onClick={handleCreate} disabled={!!actionLoading}>
                    {actionLoading === "create" ? "Creating..." : "Create Source"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}