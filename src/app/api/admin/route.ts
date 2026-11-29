import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromToken, extractTokenFromHeader, requireAdmin } from "@/lib/auth";
import { getIngestionStatus, approveOpportunity, rejectOpportunity } from "@/lib/scrapers";
import { getDeadlineStatus } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  (request.cookies.get("auth_token")?.value ?? null);

    requireAdmin(token);

    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action") || "dashboard";

    if (action === "ingestion") {
      const status = await getIngestionStatus();
      return NextResponse.json(status);
    }

    if (action === "analytics") {
      const [
        totalOpportunities,
        byType,
        byStatus,
        topTags,
        totalUsers,
        totalSaves,
        recentActivity,
      ] = await Promise.all([
        db.opportunity.count(),
        db.opportunity.groupBy({ by: ["type"], _count: true }),
        db.opportunity.groupBy({ by: ["status"], _count: true }),
        db.opportunity.findMany({ select: { tags: true }, take: 1000 }),
        db.user.count(),
        db.savedOpportunity.count(),
        db.opportunity.findMany({
          orderBy: { createdAt: "desc" },
          take: 20,
          select: { id: true, title: true, type: true, status: true, createdAt: true, viewsCount: true, savesCount: true },
        }),
      ]);

      // Count tag frequencies
      const tagCounts: Record<string, number> = {};
      for (const opp of topTags) {
        const tags = JSON.parse(opp.tags);
        for (const tag of tags) {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        }
      }

      const sortedTags = Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([tag, count]) => ({ tag, count }));

      return NextResponse.json({
        totalOpportunities,
        byType: byType.map(t => ({ type: t.type, count: t._count })),
        byStatus: byStatus.map(s => ({ status: s.status, count: s._count })),
        topTags: sortedTags,
        totalUsers,
        totalSaves,
        recentActivity,
      });
    }

    // Default: review queue
    const pending = await db.opportunity.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { source: true },
    });

    return NextResponse.json({
      pending: pending.map(p => ({
        ...p,
        tags: JSON.parse(p.tags),
        deadlineStatus: getDeadlineStatus(p.deadline),
      })),
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    console.error("[API] Admin GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  (request.cookies.get("auth_token")?.value ?? null);

    const admin = requireAdmin(token);

    const body = await request.json();
    const { action, opportunityId, reason } = body;

    if (action === "approve" && opportunityId) {
      const opp = await approveOpportunity(opportunityId, admin.userId);
      return NextResponse.json({ ...opp, tags: JSON.parse(opp.tags) });
    }

    if (action === "reject" && opportunityId) {
      const opp = await rejectOpportunity(opportunityId, admin.userId, reason);
      return NextResponse.json({ ...opp, tags: JSON.parse(opp.tags) });
    }

    if (action === "trigger_ingestion") {
      const { triggerIngestion } = await import("@/lib/scrapers");
      const result = await triggerIngestion();
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    console.error("[API] Admin POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}