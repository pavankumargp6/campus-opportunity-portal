"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ArrowRight, Sparkles, Shield, Clock } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-700 dark:to-primary-800">
      <div className="container-main">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Join 10,000+ students discovering opportunities daily</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to find your next big opportunity?
          </h2>

          <p className="text-lg text-primary-100 mb-10">
            Create your free profile, select your interests, and get personalized recommendations
            with automatic deadline reminders. Takes less than 2 minutes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" variant="secondary" className="bg-white text-primary-600 hover:bg-primary-50 w-full sm:w-auto gap-2">
                Create Free Account
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/browse">
              <Button size="lg" variant="ghost" className="text-white border-white/30 hover:bg-white/10 w-full sm:w-auto">
                Browse First
              </Button>
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-sm text-primary-100">
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4" />
              No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Cancel anytime
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              GDPR compliant
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}