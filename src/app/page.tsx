import { Suspense } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { LandingHero } from "@/components/landing/LandingHero";
import { FeaturedOpportunities } from "@/components/landing/FeaturedOpportunities";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { CTASection } from "@/components/landing/CTASection";
import { getServerUser } from "@/lib/auth-server";

export default async function HomePage() {
  const user = await getServerUser();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} />
      <main className="flex-1">
        <LandingHero />
        <FeatureGrid />
        <Suspense fallback={<FeaturedOpportunitiesSkeleton />}>
          <FeaturedOpportunities />
        </Suspense>
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}

function FeaturedOpportunitiesSkeleton() {
  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
      <div className="container-main">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Featured Opportunities</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </div>
              <div className="flex gap-2">
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20" />
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-24" />
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}