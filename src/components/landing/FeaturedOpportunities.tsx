import { db } from "@/lib/db";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { getDeadlineStatus } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

async function getFeaturedOpportunities() {
  const opportunities = await db.opportunity.findMany({
    where: {
      status: "approved",
      deadline: { gte: new Date() },
    },
    orderBy: [
      { savesCount: "desc" },
      { viewsCount: "desc" },
      { createdAt: "desc" },
    ],
    take: 6,
    include: { source: true },
  });

  return opportunities.map(opp => ({
    ...opp,
    tags: JSON.parse(opp.tags),
    deadlineStatus: getDeadlineStatus(opp.deadline),
  }));
}

export async function FeaturedOpportunities() {
  const opportunities = await getFeaturedOpportunities();

  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
      <div className="container-main">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title text-gray-900 dark:text-white mb-2">Trending This Week</h2>
            <p className="text-gray-600 dark:text-gray-400">Most saved and viewed opportunities by students like you</p>
          </div>
          <Link href="/browse">
            <Button variant="secondary" className="gap-2">
              View All
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {opportunities.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No opportunities available at the moment.</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Refresh
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {opportunities.map(opp => (
              <OpportunityCard key={opp.id} opportunity={opp} showSaveButton={false} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}