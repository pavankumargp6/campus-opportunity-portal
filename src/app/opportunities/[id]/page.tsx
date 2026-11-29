import { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getDeadlineStatus, formatDate, generateGoogleCalendarUrl } from "@/lib/utils";
import { OpportunityDetail } from "@/components/opportunities/OpportunityDetail";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { getServerUser } from "@/lib/auth-server";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const opportunity = await db.opportunity.findUnique({ where: { id } });
  if (!opportunity) return { title: "Opportunity Not Found" };
  return {
    title: `${opportunity.title} | Campus Opportunity Portal`,
    description: opportunity.description.slice(0, 160),
    openGraph: {
      title: opportunity.title,
      description: opportunity.description.slice(0, 160),
      type: "article",
    },
  };
}

export default async function OpportunityPage({ params }: Props) {
  const { id } = await params;
  const user = await getServerUser();

  const opportunity = await db.opportunity.findUnique({
    where: { id },
    include: { source: true },
  });

  if (!opportunity) notFound();

  // Increment view count
  await db.opportunity.update({
    where: { id },
    data: { viewsCount: { increment: 1 } },
  });

  // Get saved status
  let savedStatus: string | null = null;
  if (user) {
    const saved = await db.savedOpportunity.findUnique({
      where: { userId_opportunityId: { userId: user.id, opportunityId: id } },
    });
    savedStatus = saved?.status || null;
  }

  // Get similar opportunities
  const currentTags = JSON.parse(opportunity.tags);
  const similar = await db.opportunity.findMany({
    where: {
      id: { not: id },
      status: "approved",
      type: opportunity.type,
      deadline: { gte: new Date() },
    },
    take: 20,
    orderBy: { createdAt: "desc" },
  });
  
  // Filter in memory for tag overlap
  const filteredSimilar = similar
    .filter(s => {
      const sTags = JSON.parse(s.tags);
      return sTags.some((tag: string) => currentTags.includes(tag));
    })
    .slice(0, 4);

  const opportunityData = {
    ...opportunity,
    tags: currentTags,
    deadlineStatus: getDeadlineStatus(opportunity.deadline),
    savedStatus,
    googleCalendarUrl: generateGoogleCalendarUrl({
      title: opportunity.title,
      description: opportunity.description,
      startDate: opportunity.startDate,
      endDate: opportunity.endDate,
      location: opportunity.location,
      url: opportunity.url,
    }),
    similar: filteredSimilar.map(s => ({
      ...s,
      tags: JSON.parse(s.tags),
      deadlineStatus: getDeadlineStatus(s.deadline),
    })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />
      <main className="flex-1">
        <OpportunityDetail opportunity={opportunityData} user={user} />
      </main>
      <Footer />
    </div>
  );
}