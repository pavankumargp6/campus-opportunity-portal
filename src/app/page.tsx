import { Suspense } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { LandingHero } from "@/components/landing/LandingHero";
import { FeaturedOpportunities } from "@/components/landing/FeaturedOpportunities";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { CTASection } from "@/components/landing/CTASection";
import { getServerUser } from "@/lib/auth-server";
import { db } from "@/lib/db";

async function getRegistrySummary() {
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [openListings, closingThisWeek, sourcesMonitored, closing] = await Promise.all([
    db.opportunity.count({ where: { status: "approved", deadline: { gte: now } } }),
    db.opportunity.count({
      where: { status: "approved", deadline: { gte: now, lte: weekFromNow } },
    }),
    db.source.count({ where: { enabled: true } }),
    db.opportunity.findMany({
      where: { status: "approved", deadline: { gte: now } },
      orderBy: { deadline: "asc" },
      take: 3,
      select: {
        id: true,
        title: true,
        type: true,
        organizer: true,
        deadline: true,
      },
    }),
  ]);

  return { openListings, closingThisWeek, sourcesMonitored, closing };
}

export default async function HomePage() {
  const [user, summary] = await Promise.all([getServerUser(), getRegistrySummary()]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="flex-1">
        <LandingHero
          openListings={summary.openListings}
          closingThisWeek={summary.closingThisWeek}
          sourcesMonitored={summary.sourcesMonitored}
          closing={summary.closing}
        />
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
    <section className="border-b border-rule">
      <div className="container-main py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.5fr]">
          <div className="space-y-3">
            <div className="h-3 w-24 animate-pulse bg-surface-2" />
            <div className="h-8 w-56 animate-pulse bg-surface-2" />
          </div>
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="border-t border-rule pt-5">
                <div className="h-3 w-28 animate-pulse bg-surface-2" />
                <div className="mt-3 h-6 w-3/4 animate-pulse bg-surface-2" />
                <div className="mt-2 h-3 w-1/2 animate-pulse bg-surface-2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
