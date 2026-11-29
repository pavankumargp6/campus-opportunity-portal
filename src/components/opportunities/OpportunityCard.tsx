"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getDeadlineStatus, generateGoogleCalendarUrl, formatDate, relativeTime, cn } from "@/lib/utils";
import { Bookmark, Calendar, ExternalLink, Clock, MapPin, Tag, Award, Users } from "lucide-react";
import { useState } from "react";

export interface OpportunityCardProps {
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
    explanation?: string;
  };
  onSave?: (opportunityId: string, status: string) => Promise<void>;
  onRemoveSaved?: (opportunityId: string) => Promise<void>;
  showSaveButton?: boolean;
  compact?: boolean;
}

export function OpportunityCard({
  opportunity,
  onSave,
  onRemoveSaved,
  showSaveButton = true,
  compact = false,
}: OpportunityCardProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [showCalendarOptions, setShowCalendarOptions] = useState(false);

  const deadlineStatus = getDeadlineStatus(opportunity.deadline);
  const googleCalUrl = generateGoogleCalendarUrl({
    title: opportunity.title,
    description: opportunity.description,
    startDate: opportunity.startDate,
    endDate: opportunity.endDate,
    location: opportunity.location,
    url: opportunity.url,
  });

  const handleSave = async (status: string) => {
    if (!onSave) return;
    setIsSaving(true);
    try {
      await onSave(opportunity.id, status);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!onRemoveSaved) return;
    setIsSaving(true);
    try {
      await onRemoveSaved(opportunity.id);
    } finally {
      setIsSaving(false);
    }
  };

  if (compact) {
    return (
      <div className="flex items-start gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
        <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
          <Award className="w-6 h-6 text-primary-600 dark:text-primary-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate pr-2">{opportunity.title}</h3>
            <Badge variant="type" value={opportunity.type} />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{opportunity.description}</p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {opportunity.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="tag" value={tag}>{tag}</Badge>
            ))}
            {opportunity.tags.length > 3 && (
              <Badge variant="default">+{opportunity.tags.length - 3} more</Badge>
            )}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {deadlineStatus.label}
            </span>
            {opportunity.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {opportunity.location}
              </span>
            )}
            <Badge variant="mode" value={opportunity.mode} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="card-hover overflow-hidden h-full flex flex-col">
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="type" value={opportunity.type} />
            <Badge variant="cost" value={opportunity.cost} />
          </div>
          {opportunity.explanation && (
            <span className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded-full">
              <span>✨</span> Why recommended: {opportunity.explanation}
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 line-clamp-2">
          {opportunity.title}
        </h3>

        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
          {opportunity.description}
        </p>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          {opportunity.tags.slice(0, 5).map(tag => (
            <Badge key={tag} variant="tag" value={tag}>{tag}</Badge>
          ))}
          {opportunity.tags.length > 5 && (
            <Badge variant="default">+{opportunity.tags.length - 5} more</Badge>
          )}
        </div>

        <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 flex-shrink-0" />
            <span>{opportunity.organizer}</span>
          </div>
          {opportunity.eligibility && (
            <div className="flex items-center gap-2">
              <Badge className="w-4 h-4 flex-shrink-0" variant="default">🎓</Badge>
              <span className="truncate">{opportunity.eligibility}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span>
              <Badge variant="mode" value={opportunity.mode} className="mr-2" />
              {opportunity.location || "Online"}
            </span>
          </div>
          {opportunity.prizeOrStipend && (
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 flex-shrink-0 text-amber-500" />
              <span className="font-medium text-amber-700 dark:text-amber-300">{opportunity.prizeOrStipend}</span>
            </div>
          )}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
            <Clock className="w-4 h-4 flex-shrink-0" />
            <Badge variant="status" value={deadlineStatus.variant === "destructive" ? "pending" : "approved"} className="mr-2">
              {deadlineStatus.label}
            </Badge>
            {opportunity.deadline && (
              <span className="text-xs">Deadline: {formatDate(opportunity.deadline)}</span>
            )}
          </div>
        </div>
      </div>

      <CardFooter className="flex flex-wrap items-center gap-2 p-5 pt-0 border-t border-gray-100 dark:border-gray-700">
        <Button
          variant="primary"
          size="sm"
          className="flex-1 sm:flex-initial"
          onClick={() => window.open(opportunity.url, "_blank", "noopener,noreferrer")}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          View Details
        </Button>

        {showSaveButton && (
          <>
            {opportunity.savedStatus ? (
              <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                <Badge variant="status" value={opportunity.savedStatus} className="flex-1 text-center py-2">
                  {opportunity.savedStatus.charAt(0).toUpperCase() + opportunity.savedStatus.slice(1)}
                </Badge>
                {opportunity.savedStatus !== "dismissed" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemove}
                    disabled={isSaving}
                    className="text-red-600 hover:text-red-700"
                    aria-label="Remove from saved"
                  >
                    <Bookmark className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleSave("saved")}
                  disabled={isSaving}
                  className="flex-1"
                >
                  <Bookmark className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCalendarOptions(true)}
                  className="flex-1"
                >
                  <Calendar className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}

        {!showSaveButton && (
          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCalendarOptions(true)}
              className="flex-1"
            >
              <Calendar className="w-4 h-4 mr-1" />
              Add to Calendar
            </Button>
          </div>
        )}
      </CardFooter>

      {/* Calendar Dropdown */}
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
                  <p className="text-sm text-gray-500">Works with Apple Calendar, Outlook, etc.</p>
                </div>
              </a>
              <a
                href={googleCalUrl}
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
    </Card>
  );
}