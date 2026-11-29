import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromToken, extractTokenFromHeader } from "@/lib/auth";
import { getDeadlineStatus, generateICal, generateGoogleCalendarUrl } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = extractTokenFromHeader(request.headers.get("authorization")) ?? undefined;
    const user = await getUserFromToken(token);

    const opportunity = await db.opportunity.findUnique({
      where: { id },
      include: { source: true },
    });

    if (!opportunity) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Increment view count
    await db.opportunity.update({
      where: { id },
      data: { viewsCount: { increment: 1 } },
    });

    // Get saved status
    let savedStatus: string | null = null;
    if (user) {
      const saved = await db.savedOpportunity.findUnique({
        where: { userId_opportunityId: { userId: user.userId, opportunityId: id } },
      });
      savedStatus = saved?.status || null;
    }

    // Get similar opportunities (same type, overlapping tags)
    const currentTags = JSON.parse(opportunity.tags);
    const similar = await db.opportunity.findMany({
      where: {
        id: { not: id },
        status: "approved",
        type: opportunity.type,
        // Note: For JSON string tags, we filter in memory since SQLite doesn't support JSON queries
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
      .slice(0, 5);

    return NextResponse.json({
      ...opportunity,
      tags: currentTags,
      deadlineStatus: getDeadlineStatus(opportunity.deadline),
      savedStatus,
      icalUrl: `/api/opportunities/${id}/calendar.ics`,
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
    });
  } catch (error) {
    console.error("[API] GET /api/opportunities/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = extractTokenFromHeader(request.headers.get("authorization")) ?? undefined;
    const user = await getUserFromToken(token);

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const {
      title,
      description,
      type,
      tags,
      organizer,
      mode,
      location,
      eligibility,
      cost,
      prizeOrStipend,
      deadline,
      startDate,
      endDate,
      url,
      status,
    } = body;

    const opportunity = await db.opportunity.update({
      where: { id },
      data: {
        title,
        description,
        type,
        tags: tags ? JSON.stringify(tags) : undefined,
        organizer,
        mode,
        location,
        eligibility,
        cost,
        prizeOrStipend,
        deadline: deadline ? new Date(deadline) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        url,
        status,
      },
    });

    return NextResponse.json({
      ...opportunity,
      tags: JSON.parse(opportunity.tags),
    });
  } catch (error) {
    console.error("[API] PATCH /api/opportunities/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = extractTokenFromHeader(request.headers.get("authorization")) ?? undefined;
    const user = await getUserFromToken(token);

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.opportunity.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API] DELETE /api/opportunities/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}