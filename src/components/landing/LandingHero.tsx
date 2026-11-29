"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ArrowRight, Sparkles, Shield, Clock, Users, Globe, Zap } from "lucide-react";

export function LandingHero() {
  const features = [
    { icon: Sparkles, title: "Smart Discovery", desc: "AI-powered recommendations based on your interests, skills, and academic profile." },
    { icon: Shield, title: "Verified Listings", desc: "All opportunities reviewed by campus admins. No spam, no fake postings." },
    { icon: Clock, title: "Never Miss Deadlines", desc: "Automatic reminders 7, 3, and 1 day before deadlines. Calendar integration included." },
    { icon: Users, title: "Community Driven", desc: "Clubs and admins can post directly. Students can submit and upvote opportunities." },
    { icon: Globe, title: "Global & Local", desc: "Filter by online, hybrid, or on-campus events worldwide. Find opportunities near you." },
    { icon: Zap, title: "Real-time Updates", desc: "Auto-ingestion from Codeforces, Devpost, GitHub listings, and 10+ sources." },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 py-20 lg:py-32">
      <div className="container-main">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-medium mb-6 animate-fade-in">
            <Zap className="w-4 h-4" />
            <span>New: AI-powered personalized feed & automated reminders</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 dark:text-white mb-6 animate-slide-up">
            Discover Your Next
            <br />
            <span className="text-primary-600 dark:text-primary-400">Big Opportunity</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "100ms" }}>
            One platform to discover hackathons, coding contests, internships, workshops, scholarships, and technical events.
            No more scattered WhatsApp groups, LinkedIn posts, or missed deadlines.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: "200ms" }}>
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto gap-2">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/browse">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Browse Opportunities
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500 dark:text-gray-400 animate-fade-in" style={{ animationDelay: "300ms" }}>
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4" />
              50+ verified sources
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Real-time updates
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              10k+ students
            </span>
            <span className="flex items-center gap-1.5">
              <Globe className="w-4 h-4" />
              Global & local
            </span>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-xl hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${400 + index * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Background Decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100/50 dark:bg-primary-900/20 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-100/50 dark:bg-accent-900/20 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: "1s" }} />
      </div>
    </section>
  );
}