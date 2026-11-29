"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, SelectOption } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { X, Filter, SlidersHorizontal } from "lucide-react";

const OPPORTUNITY_TYPES = [
  "Hackathon",
  "Coding Contest",
  "Internship",
  "Workshop",
  "Scholarship",
  "Technical Event/Conference",
];

const DOMAIN_TAGS = [
  "AI/ML",
  "Web Dev",
  "App Dev",
  "Cybersecurity",
  "Data Science",
  "Cloud/DevOps",
  "Blockchain",
  "IoT/Robotics",
  "Competitive Programming",
  "Design/UI-UX",
  "Open Source",
  "General",
];

const MODES = ["online", "offline", "hybrid"];

export interface FilterState {
  search: string;
  type: string;
  tags: string[];
  mode: string;
  location: string;
  cost: string;
  closingSoon: boolean;
  sort: string;
}

export function FilterSidebar({
  filters,
  onFiltersChange,
  onClear,
  isOpen,
  onToggle,
}: {
  filters: FilterState;
  onFiltersChange: (filters: Partial<FilterState>) => void;
  onClear: () => void;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    types: true,
    tags: true,
    modes: true,
    other: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleTagChange = (tag: string, checked: boolean) => {
    const newTags = checked
      ? [...filters.tags, tag]
      : filters.tags.filter(t => t !== tag);
    onFiltersChange({ tags: newTags });
  };

  const typeOptions: SelectOption[] = [
    { value: "", label: "All Types" },
    ...OPPORTUNITY_TYPES.map(t => ({ value: t, label: t })),
  ];

  const modeOptions: SelectOption[] = [
    { value: "", label: "All Modes" },
    ...MODES.map(m => ({ value: m, label: m.charAt(0).toUpperCase() + m.slice(1) })),
  ];

  const costOptions: SelectOption[] = [
    { value: "", label: "Any Cost" },
    { value: "free", label: "Free" },
    { value: "paid", label: "Paid" },
  ];

  const sortOptions: SelectOption[] = [
    { value: "relevance", label: "Relevance" },
    { value: "deadline", label: "Deadline (Soonest)" },
    { value: "newest", label: "Newest First" },
    { value: "prize", label: "Prize/Stipend" },
  ];

  const hasActiveFilters = filters.type || filters.tags.length > 0 || filters.mode ||
    filters.location || filters.cost || filters.closingSoon || filters.search;

  return (
    <>
      {/* Mobile Toggle Button */}
      <Button
        variant="secondary"
        className="lg:hidden w-full justify-between"
        onClick={onToggle}
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full">
              {[
                filters.type ? 1 : 0,
                filters.tags.length,
                filters.mode ? 1 : 0,
                filters.location ? 1 : 0,
                filters.cost ? 1 : 0,
                filters.closingSoon ? 1 : 0,
              ].reduce((a, b) => a + b, 0)}
            </span>
          )}
        </span>
        <Filter className="w-4 h-4" />
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 overflow-y-auto",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Filters</h2>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClear}>
              <X className="w-4 h-4 mr-1" />
              Clear All
            </Button>
          )}
        </div>

        <div className="p-4 space-y-6">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
              Search
            </label>
            <Input
              placeholder="Search opportunities..."
              value={filters.search}
              onChange={e => onFiltersChange({ search: e.target.value })}
              className="mb-2"
            />
          </div>

          {/* Types */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("types")}
              className="flex items-center justify-between w-full text-left font-medium text-gray-900 dark:text-white"
            >
              <span>Type</span>
              <span className={cn("transition-transform", expandedSections.types ? "rotate-180" : "")}>▼</span>
            </button>
            {expandedSections.types && (
              <div className="mt-2 space-y-2">
                {OPPORTUNITY_TYPES.map(type => (
                  <label key={type} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={type}
                      checked={filters.type === type}
                      onChange={e => onFiltersChange({ type: e.target.value })}
                      className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-200">{type}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    value=""
                    checked={!filters.type}
                    onChange={e => onFiltersChange({ type: "" })}
                    className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-200">All Types</span>
                </label>
              </div>
            )}
          </div>

          {/* Domain Tags */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("tags")}
              className="flex items-center justify-between w-full text-left font-medium text-gray-900 dark:text-white"
            >
              <span>Domain Tags</span>
              <span className={cn("transition-transform", expandedSections.tags ? "rotate-180" : "")}>▼</span>
            </button>
            {expandedSections.tags && (
              <div className="mt-2 space-y-1.5 max-h-60 overflow-y-auto">
                {DOMAIN_TAGS.map(tag => (
                  <label key={tag} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.tags.includes(tag)}
                      onChange={e => handleTagChange(tag, e.target.checked)}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-200">{tag}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Mode */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("modes")}
              className="flex items-center justify-between w-full text-left font-medium text-gray-900 dark:text-white"
            >
              <span>Mode</span>
              <span className={cn("transition-transform", expandedSections.modes ? "rotate-180" : "")}>▼</span>
            </button>
            {expandedSections.modes && (
              <div className="mt-2 space-y-2">
                {MODES.map(mode => (
                  <label key={mode} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="mode"
                      value={mode}
                      checked={filters.mode === mode}
                      onChange={e => onFiltersChange({ mode: e.target.value })}
                      className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-200 capitalize">{mode}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="mode"
                    value=""
                    checked={!filters.mode}
                    onChange={e => onFiltersChange({ mode: "" })}
                    className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-200">All Modes</span>
                </label>
              </div>
            )}
          </div>

          {/* Other Filters */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("other")}
              className="flex items-center justify-between w-full text-left font-medium text-gray-900 dark:text-white"
            >
              <span>More Filters</span>
              <span className={cn("transition-transform", expandedSections.other ? "rotate-180" : "")}>▼</span>
            </button>
            {expandedSections.other && (
              <div className="mt-4 space-y-4">
                <Input
                  label="Location"
                  placeholder="e.g., Bengaluru, Remote, USA"
                  value={filters.location}
                  onChange={e => onFiltersChange({ location: e.target.value })}
                />
                <Select
                  label="Cost"
                  options={costOptions}
                  value={filters.cost}
                  onChange={e => onFiltersChange({ cost: e.target.value })}
                />
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="closingSoon"
                    checked={filters.closingSoon}
                    onChange={e => onFiltersChange({ closingSoon: e.target.checked })}
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="closingSoon" className="text-sm text-gray-700 dark:text-gray-200 cursor-pointer">
                    Closing Soon (7 days)
                  </label>
                </div>
                <Select
                  label="Sort By"
                  options={sortOptions}
                  value={filters.sort}
                  onChange={e => onFiltersChange({ sort: e.target.value })}
                />
              </div>
            )}
          </div>
        </div>

        {/* Mobile Close Button */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <Button variant="secondary" className="w-full" onClick={onToggle}>
            Done
          </Button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}
    </>
  );
}