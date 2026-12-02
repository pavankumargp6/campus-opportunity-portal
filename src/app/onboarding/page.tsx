"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/utils";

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

const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate"];
const BRANCHES = [
  "Computer Science",
  "Information Technology",
  "Data Science",
  "AI & ML",
  "Cybersecurity",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Other",
];

const OPPORTUNITY_TYPES = [
  "Hackathon",
  "Coding Contest",
  "Internship",
  "Workshop",
  "Scholarship",
  "Technical Event/Conference",
];

const MODES = ["online", "offline", "hybrid"];
const LOCATIONS = [
  "Remote",
  "Bengaluru",
  "Delhi",
  "Mumbai",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "USA",
  "Europe",
  "Singapore",
  "Other",
];

const STEPS = [
  { id: 1, title: "Interests", description: "Domains you want to hear about" },
  { id: 2, title: "Profile", description: "Year, branch, and skill level" },
  { id: 3, title: "Preferences", description: "Types, modes, and locations" },
];

const CHOICE_CLASS =
  "flex cursor-pointer items-center gap-2 border px-3 py-2.5 text-[13px] transition-colors";

export default function OnboardingPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<{
    interests: string[];
    skillLevel: string;
    year: string;
    branch: string;
    preferredTypes: string[];
    preferredModes: string[];
    preferredLocations: string[];
  }>({
    interests: [],
    skillLevel: "",
    year: "",
    branch: "",
    preferredTypes: [],
    preferredModes: [],
    preferredLocations: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        if (data.user) {
          fetch("/api/onboarding")
            .then((r) => r.json())
            .then((d) => {
              if (d.user) {
                setFormData((prev) => ({
                  ...prev,
                  interests: d.user.interests || [],
                  skillLevel: d.user.skillLevel || "",
                  year: d.user.year || "",
                  branch: d.user.branch || "",
                  preferredTypes: d.user.preferredTypes || [],
                  preferredModes: d.user.preferredModes || [],
                  preferredLocations: d.user.preferredLocations || [],
                }));
              }
            });
        }
      });
  }, []);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (field: string, item: string, checked: boolean) => {
    setFormData((prev) => {
      const currentValue = prev[field as keyof typeof prev] as string[];
      return {
        ...prev,
        [field]: checked ? [...currentValue, item] : currentValue.filter((i: string) => i !== item),
      };
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        window.location.href = "/for-you";
      } else {
        setError(data.error || "Could not save your preferences.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < STEPS.length) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const choiceClass = (selected: boolean) =>
    cn(
      CHOICE_CLASS,
      selected
        ? "border-moss bg-moss-soft text-ink"
        : "border-rule bg-surface text-ink-soft hover:border-rule-strong"
    );

  const renderStep1 = () => (
    <div className="space-y-5">
      <div>
        <h3 className="font-serif text-2xl text-ink">What should the register send you?</h3>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">
          Select the domains that match your interests. You can change this at any time.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-3">
          {DOMAIN_TAGS.map((tag) => (
            <label key={tag} className={choiceClass(formData.interests.includes(tag))}>
              <input
                type="checkbox"
                checked={formData.interests.includes(tag)}
                onChange={(e) => handleCheckboxChange("interests", tag, e.target.checked)}
                className="h-3.5 w-3.5 accent-[#2f5541] dark:accent-[#8fbfa3]"
              />
              <span className="font-medium">{tag}</span>
            </label>
          ))}
        </div>
        {formData.interests.length === 0 && (
          <p className="mt-3 text-[12px] text-rust">Select at least one domain to continue.</p>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif text-2xl text-ink">Where are you in your course?</h3>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">
          This helps the register avoid listings that are not open to you.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Select
          label="Skill level"
          options={SKILL_LEVELS.map((s) => ({ value: s, label: s }))}
          value={formData.skillLevel}
          onChange={(e) => handleChange("skillLevel", e.target.value)}
          placeholder="Select skill level"
        />
        <Select
          label="Year of study"
          options={YEARS.map((y) => ({ value: y, label: y }))}
          value={formData.year}
          onChange={(e) => handleChange("year", e.target.value)}
          placeholder="Select year"
        />
      </div>
      <Select
        label="Branch / major"
        options={BRANCHES.map((b) => ({ value: b, label: b }))}
        value={formData.branch}
        onChange={(e) => handleChange("branch", e.target.value)}
        placeholder="Select branch"
      />
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-7">
      <div>
        <h3 className="font-serif text-2xl text-ink">What should be included?</h3>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">
          Choose the formats and locations you are willing to consider.
        </p>
      </div>

      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Opportunity types
        </h4>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
          {OPPORTUNITY_TYPES.map((type) => (
            <label key={type} className={choiceClass(formData.preferredTypes.includes(type))}>
              <input
                type="checkbox"
                checked={formData.preferredTypes.includes(type)}
                onChange={(e) => handleCheckboxChange("preferredTypes", type, e.target.checked)}
                className="h-3.5 w-3.5 accent-[#2f5541] dark:accent-[#8fbfa3]"
              />
              <span className="font-medium">{type}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Mode</h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {MODES.map((mode) => (
            <label key={mode} className={choiceClass(formData.preferredModes.includes(mode))}>
              <input
                type="checkbox"
                checked={formData.preferredModes.includes(mode)}
                onChange={(e) => handleCheckboxChange("preferredModes", mode, e.target.checked)}
                className="h-3.5 w-3.5 accent-[#2f5541] dark:accent-[#8fbfa3]"
              />
              <span className="font-medium capitalize">{mode === "offline" ? "On campus" : mode}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Locations</h4>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {LOCATIONS.map((loc) => (
            <label key={loc} className={choiceClass(formData.preferredLocations.includes(loc))}>
              <input
                type="checkbox"
                checked={formData.preferredLocations.includes(loc)}
                onChange={(e) => handleCheckboxChange("preferredLocations", loc, e.target.checked)}
                className="h-3.5 w-3.5 accent-[#2f5541] dark:accent-[#8fbfa3]"
              />
              <span className="font-medium">{loc}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar user={null} />
        <main className="flex flex-1 items-center">
          <div className="container-main py-16">
            <div className="max-w-xl border-t border-rule pt-8">
              <p className="eyebrow">Preferences</p>
              <h1 className="display mt-3 text-4xl text-ink">Sign in to set your interests.</h1>
              <p className="mt-4 text-sm leading-6 text-muted">
                Your preferences are stored against your student account.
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
        <div className="container-main max-w-3xl py-10 lg:py-14">
          <header>
            <p className="eyebrow">Preferences</p>
            <h1 className="display mt-2 text-4xl text-ink sm:text-5xl">
              Tell the register what fits.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
              Three short steps. The For You page uses these answers to order the register; you can
              revise them whenever your interests change.
            </p>
          </header>

          <ol className="mt-8 grid grid-cols-3 border-y border-rule" aria-label="Progress">
            {STEPS.map((step, index) => (
              <li
                key={step.id}
                className={cn(
                  "py-3",
                  index > 0 && "border-l border-rule pl-3",
                  index < STEPS.length - 1 && "pr-3"
                )}
                aria-current={currentStep === step.id ? "step" : undefined}
              >
                <div className="flex items-baseline gap-2">
                  <span
                    className={cn(
                      "font-mono text-[11px]",
                      currentStep >= step.id ? "text-moss" : "text-muted"
                    )}
                  >
                    0{step.id}
                  </span>
                  <div>
                    <p
                      className={cn(
                        "text-[12px] font-medium",
                        currentStep >= step.id ? "text-ink" : "text-muted"
                      )}
                    >
                      {step.title}
                    </p>
                    <p className="mt-0.5 hidden text-[11px] text-muted sm:block">
                      {step.description}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 border border-rule bg-surface p-6 md:p-8">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}

            {error && (
              <div className="mt-5 border-l-2 border-rust pl-3 text-[13px] text-rust" role="alert">
                {error}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-rule pt-5">
              <Button variant="ghost" onClick={prevStep} disabled={currentStep === 1}>
                Back
              </Button>
              {currentStep < STEPS.length ? (
                <Button onClick={nextStep}>Next</Button>
              ) : (
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? "Saving…" : "Save preferences"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
