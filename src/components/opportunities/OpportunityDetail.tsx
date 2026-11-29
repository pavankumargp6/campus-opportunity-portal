"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { OpportunityCard } from "./OpportunityCard";
import { formatDate, formatDateTime, relativeTime, cn, getDeadlineStatus, TYPE_COLORS } from "@/lib/utils";
import { Bookmark, Calendar, ExternalLink, Clock, MapPin, Users, Award, Tag, Share2, ArrowLeft, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";

interface OpportunityDetailProps {
  opportunity: {
    id: string;
    title: string;
    description: string;
    type: string;
    tags: string[];
    organizer: string;
    mode: string;
    location: string | null;
    eligibility: string | null;
    cost: string;
    prizeOrStipend: string | null;
    deadline: Date | null;
    startDate: Date | null;
    endDate: Date | null;
    url: string;
    source?: { id: string; name: string } | null;
    viewsCount: number;
    savesCount: number;
    createdAt: Date;
    savedStatus?: string | null;
    deadlineStatus: { label: string; variant: string };
    googleCalendarUrl: string;
    similar: Array<{
      id: string;
      title: string;
      type: string;
      tags: string[];
      deadline: Date | null;
      organizer: string;
      mode: string;
      location: string | null;
      prizeOrStipend: string | null;
      url: string;
      deadlineStatus: { label: string; variant: string };
    }>;
  };
  user: { id: string; name: string; email: string; role: string } | null;
}

export function OpportunityDetail({ opportunity, user }: OpportunityDetailProps) {
  const [showCalendarOptions, setShowCalendarOptions] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);

  const handleSave = async (status: string) => {
    setSaving(opportunity.id);
    try {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId: opportunity.id, status }),
      });
      window.location.reload();
    } catch (error) {
      console.error("Failed to save:", error);
    } finally {
      setSaving(null);
    }
  };

  const handleRemove = async () => {
    setSaving(opportunity.id);
    try {
      await fetch(`/api/saved?opportunityId=${opportunity.id}`, { method: "DELETE" });
      window.location.reload();
    } catch (error) {
      console.error("Failed to remove:", error);
    } finally {
      setSaving(null);
    }
  };

  const deadlineStatus = getDeadlineStatus(opportunity.deadline);

  return (
    <div className="container-main py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400">Home</Link>
        <span>/</span>
        <Link href="/browse" className="hover:text-primary-600 dark:hover:text-primary-400">Browse</Link>
        <span>/</span>
        <span className="text-gray-900 dark:text-white truncate max-w-[200px]">{opportunity.title}</span>
      </nav>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="type" value={opportunity.type} className="text-sm px-3 py-1" />
              <Badge variant="cost" value={opportunity.cost} />
            </div>
            {opportunity.source && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Source: {opportunity.source.name}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{opportunity.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              {opportunity.organizer}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              Posted {relativeTime(opportunity.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              {opportunity.viewsCount} views · {opportunity.savesCount} saves
            </span>
          </div>

          {/* Key Info Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InfoCard icon={Clock} label="Deadline" value={opportunity.deadline ? formatDate(opportunity.deadline) : "TBA"} status={deadlineStatus} />
            <InfoCard icon={Calendar} label="Event Dates" value={opportunity.startDate && opportunity.endDate ? `${formatDate(opportunity.startDate)} - ${formatDate(opportunity.endDate)}` : opportunity.startDate ? formatDate(opportunity.startDate) : "TBA"} />
            <InfoCard icon={MapPin} label="Mode" value={<Badge variant="mode" value={opportunity.mode} />} subValue={opportunity.location ?? undefined} />
            <InfoCard icon={Tag} label="Type" value={opportunity.type} />
          </div>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-gray dark:prose-invert max-w-none">
              <div className="whitespace-pre-wrap">{opportunity.description}</div>
            </CardContent>
          </Card>

          {/* Eligibility */}
          {opportunity.eligibility && (
            <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="w-5 h-5" />
                  Eligibility
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-amber-700 dark:text-amber-300">{opportunity.eligibility}</p>
              </CardContent>
            </Card>
          )}

          {/* Prize/Stipend */}
          {opportunity.prizeOrStipend && (
            <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-200">
                  <Award className="w-5 h-5" />
                  Prize / Stipend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-green-700 dark:text-green-300 font-medium">{opportunity.prizeOrStipend}</p>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Domain Tags</h3>
            <div className="flex flex-wrap gap-2">
              {opportunity.tags.map((tag: string) => (
                <Badge key={tag} variant="tag" value={tag}>{tag}</Badge>
              ))}
            </div>
          </div>

          {/* Similar Opportunities */}
          {opportunity.similar.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Similar Opportunities
                  <Link href="/browse" className="text-sm font-normal text-primary-600 hover:underline">View all →</Link>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {opportunity.similar.map((opp: typeof opportunity.similar[0]) => (
                    <OpportunityCard
                      key={opp.id}
                      opportunity={{
                        ...opp,
                        description: "",
                        eligibility: null,
                        cost: "free",
                        startDate: null,
                        endDate: null,
                        source: null,
                        viewsCount: 0,
                        savesCount: 0,
                        createdAt: new Date(),
                        savedStatus: null,
                        deadlineStatus: opp.deadlineStatus,
                      }}
                      compact
                      showSaveButton={false}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - Actions */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 space-y-4">
            <CardContent className="pt-6 space-y-4">
              {/* Primary CTA */}
              <a
                href={opportunity.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button className="w-full py-3 text-lg" size="lg">
                  <ExternalLink className="w-5 h-5 mr-2" />
                  Visit Official Page
                </Button>
              </a>

              {/* Save/Status */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3">
                {user ? (
                  opportunity.savedStatus ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="status" value={opportunity.savedStatus} className="flex-1 text-center py-2">
                          {opportunity.savedStatus.charAt(0).toUpperCase() + opportunity.savedStatus.slice(1)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {["saved", "applied", "interested"].filter(s => s !== opportunity.savedStatus).map(status => (
                          <Button
                            key={status}
                            variant="secondary"
                            size="sm"
                            onClick={() => handleSave(status)}
                            disabled={saving === opportunity.id}
                            className="text-xs py-2"
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </Button>
                        ))}
                      </div>
                      {opportunity.savedStatus !== "dismissed" && (
                        <Button variant="ghost" size="sm" className="w-full text-red-600" onClick={handleRemove}>
                          Remove from tracking
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Button className="w-full py-2" onClick={() => handleSave("saved")} disabled={saving === opportunity.id}>
                        <Bookmark className="w-4 h-4 mr-2" />
                        Save Opportunity
                      </Button>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="secondary" size="sm" onClick={() => handleSave("applied")} disabled={saving === opportunity.id} className="py-2">
                          Applied
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => handleSave("interested")} disabled={saving === opportunity.id} className="py-2">
                          Interested
                        </Button>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                      Sign in to save and track this opportunity
                    </p>
                    <Link href="/login">
                      <Button className="w-full" variant="primary">
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/register">
                      <Button className="w-full" variant="secondary">
                        Create Account
                      </Button>
                    </Link>
                  </div>
                )}

                {/* Calendar */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => setShowCalendarOptions(true)}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Add to Calendar
                  </Button>
                </div>

                {/* Share */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <Button variant="ghost" className="w-full" onClick={async () => {
                    if (navigator.share) {
                      await navigator.share({ title: opportunity.title, url: opportunity.url });
                    } else {
                      navigator.clipboard.writeText(opportunity.url);
                    }
                  }}>
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <h4 className="font-semibold">Quick Stats</h4>
              <div className="space-y-2 text-sm">
                <StatRow label="Views" value={opportunity.viewsCount.toLocaleString()} />
                <StatRow label="Saves" value={opportunity.savesCount.toLocaleString()} />
                <StatRow label="Posted" value={relativeTime(opportunity.createdAt)} />
                {opportunity.deadline && (
                  <StatRow label="Deadline" value={formatDate(opportunity.deadline)} />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Calendar Modal */}
      {showCalendarOptions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowCalendarOptions(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
            <h4 className="font-semibold mb-4">Add to Calendar</h4>
            <div className="space-y-3">
              <a
                href={`/api/opportunities/${opportunity.id}/calendar.ics`}
                className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <Calendar className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-medium">Download .ics file</p>
                  <p className="text-sm text-gray-500">Apple Calendar, Outlook, etc.</p>
                </div>
              </a>
              <a
                href={opportunity.googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="w-5 h-5 flex items-center justify-center bg-[#4285F4] rounded">
                  <svg className="w-3 h-3 text-white" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm-1.25 17.29c-.84 0-1.58-.31-2.12-.94l-5.3-4.42c-1.07-.89-1.07-2.36 0-3.25 1.06-.89 2.78-.89 3.85 0l3.57 2.98 4.89-4.21c1.07-.89 2.79-.89 3.85 0 1.07.89 1.07 2.36 0 3.25l-5.3 4.42c-.54.63-1.28.94-2.12.94z"/>
                  </svg>
                </div>
                <div>
                  <p className="font-medium">Google Calendar</p>
                  <p className="text-sm text-gray-500">Add directly to Google Calendar</p>
                </div>
              </a>
            </div>
            <Button variant="secondary" className="w-full mt-4" onClick={() => setShowCalendarOptions(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoCard({ icon: Icon, label, value, status, subValue }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | React.ReactNode;
  status?: { label: string; variant: string };
  subValue?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
        <Icon className="w-4 h-4" />
        <span className="font-medium">{label}</span>
      </div>
      <div className="text-lg font-semibold text-gray-900 dark:text-white">
        {typeof value === "string" ? value : value}
      </div>
      {status && (
        <Badge variant="status" value={status.variant === "destructive" ? "pending" : "approved"} className="mt-1">
          {status.label}
        </Badge>
      )}
      {subValue && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subValue}</p>
      )}
    </Card>
  );
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-600 dark:text-gray-400">{label}</span>
      <span className="font-medium text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}