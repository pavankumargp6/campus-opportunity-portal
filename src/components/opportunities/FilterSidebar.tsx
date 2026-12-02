"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, SelectOption } from "@/components/ui/Select";
import { SlidersHorizontal, X } from "lucide-react";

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

const CHECKBOX_CLASS =
  "h-3.5 w-3.5 rounded-[1px] border-rule accent-[#2f5541] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss dark:accent-[#8fbfa3]";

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
    tags: false,
    modes: true,
    other: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleTagChange = (tag: string, checked: boolean) => {
    const newTags = checked ? [...filters.tags, tag] : filters.tags.filter((t) => t !== tag);
    onFiltersChange({ tags: newTags });
  };

  const costOptions: SelectOption[] = [
    { value: "", label: "Any cost" },
    { value: "free", label: "Free" },
    { value: "paid", label: "Paid" },
  ];

  const sortOptions: SelectOption[] = [
    { value: "relevance", label: "Relevance" },
    { value: "deadline", label: "Deadline (soonest)" },
    { value: "newest", label: "Newest first" },
  ];

  const activeCount = [
    filters.type ? 1 : 0,
    filters.tags.length,
    filters.mode ? 1 : 0,
    filters.location ? 1 : 0,
    filters.cost ? 1 : 0,
    filters.closingSoon ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const hasActiveFilters = Boolean(
    filters.type ||
      filters.tags.length ||
      filters.mode ||
      filters.location ||
      filters.cost ||
      filters.closingSoon ||
      filters.search
  );

  return (
    <>
      <button
        type="button"
        className="flex items-center justify-between border border-rule bg-surface px-4 py-2.5 text-[13px] font-medium text-ink lg:hidden"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          Filters
          {activeCount > 0 && (
            <span className="border border-rule bg-surface-2 px-1.5 text-[10px] text-ink-soft">
              {activeCount}
            </span>
          )}
        </span>
        <span className="text-[11px] text-muted">Refine</span>
      </button>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[290px] overflow-y-auto border-r border-rule bg-paper px-5 pb-24 pt-5 transition-transform duration-200",
          "lg:static lg:z-auto lg:w-auto lg:translate-x-0 lg:overflow-visible lg:border-r-0 lg:bg-transparent lg:p-0",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        aria-label="Filter opportunities"
      >
        <div className="flex items-center justify-between border-b border-rule pb-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">Filters</h2>
          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClear}
                className="text-[11px] text-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-rust"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onToggle}
              className="p-1 text-muted transition-colors hover:text-ink lg:hidden"
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="pt-5">
          <Input
            id="filter-search"
            label="Search"
            placeholder="Title, organiser, keyword"
            value={filters.search}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
          />
        </div>

        <section>
          <button
            type="button"
            onClick={() => toggleSection("types")}
            aria-expanded={expandedSections.types}
            className="flex w-full items-center justify-between border-t border-rule py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-ink"
          >
            <span>Type</span>
            <span aria-hidden="true" className="text-muted">{expandedSections.types ? "−" : "+"}</span>
          </button>
          {expandedSections.types && (
            <div className="pb-4">
              <label className="flex cursor-pointer items-center gap-2 py-1 text-[13px] text-ink-soft hover:text-ink">
                <input
                  type="radio"
                  name="type"
                  value=""
                  checked={!filters.type}
                  onChange={() => onFiltersChange({ type: "" })}
                  className={CHECKBOX_CLASS}
                />
                All types
              </label>
              {OPPORTUNITY_TYPES.map((type) => (
                <label
                  key={type}
                  className="flex cursor-pointer items-center gap-2 py-1 text-[13px] text-ink-soft hover:text-ink"
                >
                  <input
                    type="radio"
                    name="type"
                    value={type}
                    checked={filters.type === type}
                    onChange={(e) => onFiltersChange({ type: e.target.value })}
                    className={CHECKBOX_CLASS}
                  />
                  {type}
                </label>
              ))}
            </div>
          )}
        </section>

        <section>
          <button
            type="button"
            onClick={() => toggleSection("tags")}
            aria-expanded={expandedSections.tags}
            className="flex w-full items-center justify-between border-t border-rule py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-ink"
          >
            <span>Domain</span>
            <span aria-hidden="true" className="text-muted">{expandedSections.tags ? "−" : "+"}</span>
          </button>
          {expandedSections.tags && (
            <div className="max-h-64 overflow-y-auto pb-4">
              {DOMAIN_TAGS.map((tag) => (
                <label
                  key={tag}
                  className="flex cursor-pointer items-center gap-2 py-1 text-[13px] text-ink-soft hover:text-ink"
                >
                  <input
                    type="checkbox"
                    checked={filters.tags.includes(tag)}
                    onChange={(e) => handleTagChange(tag, e.target.checked)}
                    className={CHECKBOX_CLASS}
                  />
                  {tag}
                </label>
              ))}
            </div>
          )}
        </section>

        <section>
          <button
            type="button"
            onClick={() => toggleSection("modes")}
            aria-expanded={expandedSections.modes}
            className="flex w-full items-center justify-between border-t border-rule py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-ink"
          >
            <span>Mode</span>
            <span aria-hidden="true" className="text-muted">{expandedSections.modes ? "−" : "+"}</span>
          </button>
          {expandedSections.modes && (
            <div className="pb-4">
              <label className="flex cursor-pointer items-center gap-2 py-1 text-[13px] text-ink-soft hover:text-ink">
                <input
                  type="radio"
                  name="mode"
                  value=""
                  checked={!filters.mode}
                  onChange={() => onFiltersChange({ mode: "" })}
                  className={CHECKBOX_CLASS}
                />
                Any mode
              </label>
              {MODES.map((mode) => (
                <label
                  key={mode}
                  className="flex cursor-pointer items-center gap-2 py-1 text-[13px] capitalize text-ink-soft hover:text-ink"
                >
                  <input
                    type="radio"
                    name="mode"
                    value={mode}
                    checked={filters.mode === mode}
                    onChange={(e) => onFiltersChange({ mode: e.target.value })}
                    className={CHECKBOX_CLASS}
                  />
                  {mode === "offline" ? "On campus" : mode}
                </label>
              ))}
            </div>
          )}
        </section>

        <section>
          <button
            type="button"
            onClick={() => toggleSection("other")}
            aria-expanded={expandedSections.other}
            className="flex w-full items-center justify-between border-t border-rule py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-ink"
          >
            <span>More</span>
            <span aria-hidden="true" className="text-muted">{expandedSections.other ? "−" : "+"}</span>
          </button>
          {expandedSections.other && (
            <div className="space-y-4 pb-4">
              <Input
                id="filter-location"
                label="Location"
                placeholder="City, country, or remote"
                value={filters.location}
                onChange={(e) => onFiltersChange({ location: e.target.value })}
              />
              <Select
                id="filter-cost"
                label="Cost"
                options={costOptions}
                value={filters.cost}
                onChange={(e) => onFiltersChange({ cost: e.target.value })}
              />
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-soft">
                <input
                  type="checkbox"
                  id="closingSoon"
                  checked={filters.closingSoon}
                  onChange={(e) => onFiltersChange({ closingSoon: e.target.checked })}
                  className={CHECKBOX_CLASS}
                />
                Closing in the next 7 days
              </label>
              <Select
                id="filter-sort"
                label="Sort by"
                options={sortOptions}
                value={filters.sort}
                onChange={(e) => onFiltersChange({ sort: e.target.value })}
              />
            </div>
          )}
        </section>

        <div className="sticky bottom-0 mt-6 border-t border-rule bg-paper py-3 lg:hidden">
          <Button variant="secondary" className="w-full" onClick={onToggle}>
            Show results
          </Button>
        </div>
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}
    </>
  );
}
