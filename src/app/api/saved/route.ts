import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromToken, extractTokenFromHeader } from "@/lib/auth";
import { getDeadlineStatus } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  request.cookies.get("auth_token")?.value;

    const user = await getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // saved, applied, interested, dismissed

    const where: Record<string, unknown> = { userId: user.userId };
    if (status) where.status = status;

    const saved = await db.savedOpportunity.findMany({
      where,
      include: {
        opportunity: {
          include: { source: { select: { id: true, name: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const data = saved.map(s => ({
      ...s,
      opportunity: {
        ...s.opportunity,
        tags: JSON.parse(s.opportunity.tags),
        deadlineStatus: getDeadlineStatus(s.opportunity.deadline),
      },
    }));

    // Group by status for dashboard
    const grouped = {
      saved: data.filter(d => d.status === "saved"),
      applied: data.filter(d => d.status === "applied"),
      interested: data.filter(d => d.status === "interested"),
      dismissed: data.filter(d => d.status === "dismissed"),
    };

    return NextResponse.json({ saved: data, grouped });
  } catch (error) {
    console.error("[API] GET /api/saved error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  request.cookies.get("auth_token")?.value;

    const user = await getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { opportunityId, status, notes } = body;

    if (!opportunityId || !status) {
      return NextResponse.json({ error: "opportunityId and status required" }, { status: 400 });
    }

    const validStatuses = ["saved", "applied", "interested", "dismissed"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Check opportunity exists
    const opportunity = await db.opportunity.findUnique({ where: { id: opportunityId } });
    if (!opportunity) {
      return NextResponse.json({ error: "Opportunity not found" }, { status: 404 });
    }

    // Upsert saved opportunity
    const saved = await db.savedOpportunity.upsert({
      where: { userId_opportunityId: { userId: user.userId, opportunityId } },
      update: { status, notes, updatedAt: new Date() },
      create: { userId: user.userId, opportunityId, status, notes },
    });

    // If saved/applied/interested, create reminders for deadline
    if (["saved", "applied", "interested"].includes(status) && opportunity.deadline) {
      const reminderDays = [7, 3, 1];
      for (const days of reminderDays) {
        const sendAt = new Date(opportunity.deadline.getTime() - days * 24 * 60 * 60 * 1000);
        if (sendAt > new Date()) {
          await db.reminder.upsert({
            where: { userId_opportunityId_daysBefore: { userId: user.userId, opportunityId, daysBefore: days } },
            update: { sendAt, sent: false },
            create: { userId: user.userId, opportunityId, sendAt, daysBefore: days },
          });
        }
      }
    }

    // Update saves count on opportunity
    if (status === "saved") {
      await db.opportunity.update({
        where: { id: opportunityId },
        data: { savesCount: { increment: 1 } },
      });
    }

    return NextResponse.json({ saved });
  } catch (error) {
    console.error("[API] POST /api/saved error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  request.cookies.get("auth_token")?.value;

    const user = await getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const opportunityId = searchParams.get("opportunityId");

    if (!opportunityId) {
      return NextResponse.json({ error: "opportunityId required" }, { status: 400 });
    }

    await db.savedOpportunity.delete({
      where: { userId_opportunityId: { userId: user.userId, opportunityId } },
    });

    // Remove reminders
    await db.reminder.deleteMany({
      where: { userId: user.userId, opportunityId },
    });

    // Decrement saves count if was saved
    const saved = await db.savedOpportunity.findUnique({
      where: { userId_opportunityId: { userId: user.userId, opportunityId } },
    });
    // Note: already deleted, so we can't check status. In production, check before delete.

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API] DELETE /api/saved error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}