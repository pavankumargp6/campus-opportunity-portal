"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, SelectOption } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { getServerUser } from "@/lib/auth-server";
import { Plus, Loader2, CheckCircle } from "lucide-react";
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

export default function AdminPostPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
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

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (tag: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      tags: checked
        ? [...prev.tags, tag]
        : prev.tags.filter(t => t !== tag),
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
        setFormData({
          title: "",
          description: "",
          type: "Hackathon",
          tags: [],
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
        });
        setTimeout(() => setSuccess(false), 3000);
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
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-8 max-w-3xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Plus className="w-8 h-8 text-primary-600" />
              Post New Opportunity
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manually add an opportunity that will be immediately visible to all students.
            </p>
          </div>

          {success && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium text-green-800 dark:text-green-200">Opportunity posted successfully!</p>
                <p className="text-sm text-green-700 dark:text-green-300">It's now live and visible to all students.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Opportunity Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Title *"
                    placeholder="e.g., Global AI Hackathon 2026"
                    value={formData.title}
                    onChange={e => handleChange("title", e.target.value)}
                    required
                  />
                  <Select
                    label="Type *"
                    options={OPPORTUNITY_TYPES.map(t => ({ value: t, label: t }))}
                    value={formData.type}
                    onChange={e => handleChange("type", e.target.value)}
                    required
                  />
                </div>

                <Textarea
                  label="Description *"
                  placeholder="Describe the opportunity, what participants will do, prizes, schedule, etc."
                  value={formData.description}
                  onChange={e => handleChange("description", e.target.value)}
                  required
                  rows={6}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Domain Tags *
                  </label>
                  <p className="text-xs text-gray-500 mb-3">Select all that apply</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {DOMAIN_TAGS.map(tag => (
                      <label
                        key={tag}
                        className={cn(
                          "flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all",
                          formData.tags.includes(tag)
                            ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                            : "border-gray-200 dark:border-gray-700 hover:border-primary-300"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={formData.tags.includes(tag)}
                          onChange={e => handleCheckboxChange(tag, e.target.checked)}
                          className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                        <span className="text-sm font-medium">{tag}</span>
                      </label>
                    ))}
                  </div>
                  {formData.tags.length === 0 && (
                    <p className="text-sm text-red-600 mt-1">Please select at least one tag</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Organizer *"
                    placeholder="e.g., Google, MIT Tech Club, Company Name"
                    value={formData.organizer}
                    onChange={e => handleChange("organizer", e.target.value)}
                    required
                  />
                  <Select
                    label="Mode *"
                    options={MODES.map(m => ({ value: m, label: m.charAt(0).toUpperCase() + m.slice(1) }))}
                    value={formData.mode}
                    onChange={e => handleChange("mode", e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Location"
                    placeholder="e.g., Bengaluru, Remote, San Francisco, CA"
                    value={formData.location}
                    onChange={e => handleChange("location", e.target.value)}
                  />
                  <Select
                    label="Cost"
                    options={COSTS.map(c => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))}
                    value={formData.cost}
                    onChange={e => handleChange("cost", e.target.value)}
                  />
                </div>

                <Input
                  label="Eligibility"
                  placeholder="e.g., 3rd & 4th year CS students, All university students, Open to all"
                  value={formData.eligibility}
                  onChange={e => handleChange("eligibility", e.target.value)}
                />

                <Input
                  label="Prize / Stipend"
                  placeholder="e.g., $10,000, ₹50,000/month, Travel grant, Certificate"
                  value={formData.prizeOrStipend}
                  onChange={e => handleChange("prizeOrStipend", e.target.value)}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Registration Deadline *"
                    type="date"
                    value={formData.deadline}
                    onChange={e => handleChange("deadline", e.target.value)}
                    required
                  />
                  <Input
                    label="Event Start Date"
                    type="date"
                    value={formData.startDate}
                    onChange={e => handleChange("startDate", e.target.value)}
                  />
                  <Input
                    label="Event End Date"
                    type="date"
                    value={formData.endDate}
                    onChange={e => handleChange("endDate", e.target.value)}
                  />
                </div>

                <Input
                  label="Official URL *"
                  type="url"
                  placeholder="https://example.com/opportunity"
                  value={formData.url}
                  onChange={e => handleChange("url", e.target.value)}
                  required
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button type="button" variant="secondary" onClick={() => window.history.back()}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading} className="gap-2">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post Opportunity"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}