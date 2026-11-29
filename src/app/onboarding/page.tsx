"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, SelectOption } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { getServerUser } from "@/lib/auth-server";
import { Sparkles, ArrowRight, Brain, Target, Users, BookOpen, Zap } from "lucide-react";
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
const LOCATIONS = ["Remote", "Bengaluru", "Delhi", "Mumbai", "Hyderabad", "Chennai", "Pune", "Kolkata", "USA", "Europe", "Singapore", "Other"];

const STEPS = [
  { id: 1, title: "Interests", icon: Sparkles, description: "Select your domain interests" },
  { id: 2, title: "Profile", icon: Users, description: "Academic details & skill level" },
  { id: 3, title: "Preferences", icon: Target, description: "Opportunity types, modes & locations" },
];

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

  // Fetch user
  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => {
        setUser(data.user);
        if (data.user) {
          // Pre-fill form with existing data
          fetch("/api/onboarding")
            .then(r => r.json())
            .then(d => {
              if (d.user) {
                setFormData(prev => ({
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
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (field: string, item: string, checked: boolean) => {
    setFormData(prev => {
      const currentValue = prev[field as keyof typeof prev] as string[];
      return {
        ...prev,
        [field]: checked
          ? [...currentValue, item]
          : currentValue.filter((i: string) => i !== item),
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
        setError(data.error || "Failed to save preferences");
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

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">What are you interested in?</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Select all domains that match your interests. This helps us recommend relevant opportunities.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {DOMAIN_TAGS.map(tag => (
            <label
              key={tag}
              className={cn(
                "flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all",
                formData.interests.includes(tag)
                  ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
              )}
            >
              <input
                type="checkbox"
                checked={formData.interests.includes(tag)}
                onChange={e => handleCheckboxChange("interests", tag, e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium">{tag}</span>
            </label>
          ))}
        </div>
        {formData.interests.length === 0 && (
          <p className="text-sm text-red-600">Please select at least one interest</p>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Skill Level"
          options={SKILL_LEVELS.map(s => ({ value: s, label: s }))}
          value={formData.skillLevel}
          onChange={e => handleChange("skillLevel", e.target.value)}
          placeholder="Select skill level"
        />
        <Select
          label="Year of Study"
          options={YEARS.map(y => ({ value: y, label: y }))}
          value={formData.year}
          onChange={e => handleChange("year", e.target.value)}
          placeholder="Select year"
        />
      </div>
      <Select
        label="Branch / Major"
        options={BRANCHES.map(b => ({ value: b, label: b }))}
        value={formData.branch}
        onChange={e => handleChange("branch", e.target.value)}
        placeholder="Select branch"
      />
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium mb-3">Preferred Opportunity Types</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {OPPORTUNITY_TYPES.map(type => (
            <label
              key={type}
              className={cn(
                "flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all",
                formData.preferredTypes.includes(type)
                  ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
              )}
            >
              <input
                type="checkbox"
                checked={formData.preferredTypes.includes(type)}
                onChange={e => handleCheckboxChange("preferredTypes", type, e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium">{type}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-medium mb-3">Preferred Modes</h4>
        <div className="flex flex-wrap gap-3">
          {MODES.map(mode => (
            <label
              key={mode}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer transition-all",
                formData.preferredModes.includes(mode)
                  ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
              )}
            >
              <input
                type="checkbox"
                checked={formData.preferredModes.includes(mode)}
                onChange={e => handleCheckboxChange("preferredModes", mode, e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium capitalize">{mode}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-medium mb-3">Preferred Locations</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {LOCATIONS.map(loc => (
            <label
              key={loc}
              className={cn(
                "flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all",
                formData.preferredLocations.includes(loc)
                  ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
              )}
            >
              <input
                type="checkbox"
                checked={formData.preferredLocations.includes(loc)}
                onChange={e => handleCheckboxChange("preferredLocations", loc, e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium">{loc}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        <Navbar user={null} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center px-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Sign in to customize your feed</h1>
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
        <div className="container-main py-8 max-w-3xl">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {STEPS.map((step, index) => (
                <div key={step.id} className="flex flex-col items-center flex-1 relative">
                  {index < STEPS.length - 1 && (
                    <div className="absolute top-5 left-1/2 w-full h-1 bg-gray-200 dark:bg-gray-700 z-0" />
                  )}
                  <div className={cn(
                    "relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                    currentStep > step.id
                      ? "bg-primary-600 text-white"
                      : currentStep === step.id
                      ? "bg-primary-600 text-white ring-4 ring-primary-200 dark:ring-primary-800"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                  )}>
                    {currentStep > step.id ? <ArrowRight className="w-5 h-5" /> : <step.icon className="w-5 h-5" />}
                  </div>
                  <span className={cn("mt-2 text-xs font-medium text-center", currentStep >= step.id ? "text-gray-900 dark:text-white" : "text-gray-500")}>
                    {step.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                Step {currentStep}: {STEPS[currentStep - 1].title}
              </h2>
              <p className="text-gray-600 dark:text-gray-400">{STEPS[currentStep - 1].description}</p>
            </div>

            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button variant="secondary" onClick={prevStep} disabled={currentStep === 1}>
                Back
              </Button>
              <div className="flex gap-3">
                {currentStep < STEPS.length ? (
                  <Button variant="primary" onClick={nextStep}>
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
                    {submitting ? "Saving..." : "Complete Setup"}
                    <Sparkles className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
                {error}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}