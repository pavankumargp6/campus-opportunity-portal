"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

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
const COSTS = ["free", "paid"];

const EMPTY_FORM = {
  title: "",
  description: "",
  type: "Hackathon",
  tags: [] as string[],
  organizer: "",
  mode: "online",
  location: "",
  eligibility: "",
  cost: "free",
  prizeOrStipend: "",
  deadline: "",
  startDate: "",
  endDate: "",
  url: "",
};

export default function AdminPostPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user?.role !== "ADMIN") {
          window.location.href = "/";
        } else {
          setUser(data.user);
        }
      });
  }, []);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (tag: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      tags: checked ? [...prev.tags, tag] : prev.tags.filter((t) => t !== tag),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", ...formData }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setFormData(EMPTY_FORM);
        setTimeout(() => setSuccess(false), 4000);
      } else {
        setError(data.error || "Failed to create opportunity");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main max-w-4xl py-10 lg:py-14">
          <header className="border-b border-rule pb-8">
            <p className="eyebrow">Staff · Manual listing</p>
            <h1 className="display mt-2 text-4xl text-ink sm:text-5xl">Post a listing</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
              Use this form for listings that arrive by email or from a campus office. Manual
              listings are published immediately; scraped listings still go through the review
              queue.
            </p>
          </header>

          {success && (
            <div className="mt-6 flex items-start gap-3 border-l-2 border-moss bg-moss-soft px-4 py-3" role="status">
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
              <div>
                <p className="text-[13px] font-medium text-ink">Listing published.</p>
                <p className="text-[12px] text-ink-soft">
                  It is now in the public register and can be saved by students.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 flex items-start gap-3 border-l-2 border-rust bg-rust-soft px-4 py-3" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rust" aria-hidden="true" />
              <p className="text-[13px] text-rust">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 border border-rule bg-surface">
            <section className="p-5 sm:p-7">
              <h2 className="font-serif text-xl text-ink">The listing</h2>
              <p className="mt-1 text-[12px] text-muted">
                Write it the way a student would see it in the register.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="Title *"
                  placeholder="e.g., Global AI Hackathon 2026"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  required
                />
                <Select
                  label="Type *"
                  options={OPPORTUNITY_TYPES.map((t) => ({ value: t, label: t }))}
                  value={formData.type}
                  onChange={(e) => handleChange("type", e.target.value)}
                  required
                />
              </div>

              <div className="mt-4">
                <Textarea
                  label="Description *"
                  placeholder="What participants will do, the schedule, prizes, and anything else a student needs to decide."
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  required
                  rows={6}
                />
              </div>

              <div className="mt-4">
                <Input
                  label="Official URL *"
                  type="url"
                  placeholder="https://example.com/opportunity"
                  value={formData.url}
                  onChange={(e) => handleChange("url", e.target.value)}
                  required
                />
              </div>
            </section>

            <section className="border-t border-rule p-5 sm:p-7">
              <h2 className="font-serif text-xl text-ink">Classification</h2>
              <p className="mt-1 text-[12px] text-muted">
                Domains feed the For You ranking. Select every one that applies.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
                {DOMAIN_TAGS.map((tag) => (
                  <label
                    key={tag}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 border px-2.5 py-2 text-[13px] transition-colors",
                      formData.tags.includes(tag)
                        ? "border-moss bg-moss-soft text-ink"
                        : "border-rule bg-paper text-ink-soft hover:border-rule-strong"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={formData.tags.includes(tag)}
                      onChange={(e) => handleCheckboxChange(tag, e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#2f5541] dark:accent-[#8fbfa3]"
                    />
                    <span className="font-medium">{tag}</span>
                  </label>
                ))}
              </div>
              {formData.tags.length === 0 && (
                <p className="mt-2 text-[12px] text-rust">Select at least one domain.</p>
              )}
            </section>

            <section className="border-t border-rule p-5 sm:p-7">
              <h2 className="font-serif text-xl text-ink">Logistics</h2>
              <p className="mt-1 text-[12px] text-muted">
                Where it happens, who it is for, and what it pays.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="Organiser *"
                  placeholder="e.g., Google, MIT Tech Club, Company Name"
                  value={formData.organizer}
                  onChange={(e) => handleChange("organizer", e.target.value)}
                  required
                />
                <Select
                  label="Mode *"
                  options={MODES.map((m) => ({
                    value: m,
                    label: m === "offline" ? "On campus" : m.charAt(0).toUpperCase() + m.slice(1),
                  }))}
                  value={formData.mode}
                  onChange={(e) => handleChange("mode", e.target.value)}
                  required
                />
                <Input
                  label="Location"
                  placeholder="e.g., Bengaluru, Remote, San Francisco, CA"
                  value={formData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                />
                <Select
                  label="Cost"
                  options={COSTS.map((c) => ({
                    value: c,
                    label: c.charAt(0).toUpperCase() + c.slice(1),
                  }))}
                  value={formData.cost}
                  onChange={(e) => handleChange("cost", e.target.value)}
                />
                <Input
                  label="Eligibility"
                  placeholder="e.g., 3rd & 4th year CS students, all university students"
                  value={formData.eligibility}
                  onChange={(e) => handleChange("eligibility", e.target.value)}
                />
                <Input
                  label="Prize / stipend"
                  placeholder="e.g., $10,000, ₹50,000/month, travel grant"
                  value={formData.prizeOrStipend}
                  onChange={(e) => handleChange("prizeOrStipend", e.target.value)}
                />
              </div>
            </section>

            <section className="border-t border-rule p-5 sm:p-7">
              <h2 className="font-serif text-xl text-ink">Dates</h2>
              <p className="mt-1 text-[12px] text-muted">
                The registration deadline is required. Event dates are optional.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                <Input
                  label="Registration deadline *"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => handleChange("deadline", e.target.value)}
                  required
                />
                <Input
                  label="Event start"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleChange("startDate", e.target.value)}
                />
                <Input
                  label="Event end"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleChange("endDate", e.target.value)}
                />
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-rule px-5 py-4 sm:px-7">
              <Button type="button" variant="secondary" onClick={() => window.history.back()}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="gap-2">
                {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {loading ? "Publishing…" : "Publish listing"}
              </Button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
