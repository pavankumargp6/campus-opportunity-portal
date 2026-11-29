"use client";

import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Award, Code, Briefcase, GraduationCap, BookOpen, Calendar, CheckCircle } from "lucide-react";

const opportunityTypes = [
  { icon: Award, label: "Hackathons", count: "15+", color: "text-purple-600 bg-purple-100", description: "Build innovative projects in 24-48 hours. Win prizes, network, and showcase skills." },
  { icon: Code, label: "Coding Contests", count: "8+", color: "text-blue-600 bg-blue-100", description: "Algorithmic challenges from Codeforces, LeetCode, ICPC, and company-hosted contests." },
  { icon: Briefcase, label: "Internships", count: "25+", color: "text-green-600 bg-green-100", description: "Summer, fall, and year-round internships at top tech companies and startups." },
  { icon: GraduationCap, label: "Workshops", count: "12+", color: "text-orange-600 bg-orange-100", description: "Hands-on bootcamps on AI, Web Dev, Cloud, Security, and emerging technologies." },
  { icon: BookOpen, label: "Scholarships", count: "6+", color: "text-amber-600 bg-amber-100", description: "Merit and need-based scholarships, travel grants, and fellowship programs." },
  { icon: Calendar, label: "Tech Events", count: "10+", color: "text-indigo-600 bg-indigo-100", description: "Conferences, summits, meetups, and student-focused tech gatherings worldwide." },
];

const stats = [
  { value: "50+", label: "Active Sources" },
  { value: "10k+", label: "Student Users" },
  { value: "500+", label: "Opportunities/Month" },
  { value: "95%", label: "Recommendation Accuracy" },
];

export function FeatureGrid() {
  return (
    <section className="py-20 bg-white dark:bg-gray-900">
      <div className="container-main">
        <div className="text-center mb-16">
          <h2 className="section-title text-gray-900 dark:text-white mb-4">Explore by Category</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Every opportunity is automatically categorized by type, domain tags, mode, eligibility, and deadline.
            Filter and search to find exactly what matches your profile.
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, i) => (
            <div key={i} className="text-center p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-1">{stat.value}</div>
              <div className="text-gray-600 dark:text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Opportunity Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunityTypes.map((type, index) => (
            <Card key={type.label} className="card-hover h-full">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-14 h-14 rounded-xl ${type.color} dark:bg-opacity-30 flex items-center justify-center`}>
                    <type.icon className="w-7 h-7" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{type.label}</h3>
                      <Badge variant="default" className="text-xs">{type.count} active</Badge>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{type.description}</p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                      Auto-categorized
                      <span className="mx-1">•</span>
                      <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                      Deadline tracking
                      <span className="mx-1">•</span>
                      <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                      Calendar export
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}