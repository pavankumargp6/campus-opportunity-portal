import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromToken, extractTokenFromHeader } from "@/lib/auth";
import { categorizeOpportunity } from "@/lib/categorizer";
import { computeDedupeHash } from "@/lib/categorizer";

const OPPORTUNITY_TYPES = [
  "Hackathon",
  "Coding Contest",
  "Internship",
  "Workshop",
  "Scholarship",
  "Technical Event/Conference",
];

const DOMAIN_TAGS = [
  "AI/ML",
  "Web Dev",
  "App Dev",
  "Cybersecurity",
  "Data Science",
  "Cloud/DevOps",
  "Blockchain",
  "IoT/Robotics",
  "Competitive Programming",
  "Design/UI-UX",
  "Open Source",
  "General",
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    const offset = (page - 1) * limit;

    // Filters
    const type = searchParams.get("type");
    const tags = searchParams.get("tags")?.split(",").filter(Boolean) || [];
    const mode = searchParams.get("mode");
    const location = searchParams.get("location");
    const cost = searchParams.get("cost");
    const eligibility = searchParams.get("eligibility");
    const search = searchParams.get("search");
    const closingSoon = searchParams.get("closingSoon") === "true";
    const sort = searchParams.get("sort") || "relevance"; // relevance, deadline, newest, prize

    // Build where clause
    const where: Record<string, unknown> = {
      status: "approved",
    };
    const andConditions: Record<string, unknown>[] = [];

    if (type && OPPORTUNITY_TYPES.includes(type)) {
      where.type = type;
    }

    if (tags.length > 0) {
      // Tags are stored as a JSON string array; match the quoted token so
      // partial names (e.g. "Web" vs "Web Dev") do not collide.
      andConditions.push({
        OR: tags.map((tag) => ({ tags: { contains: `"${tag}"` } })),
      });
    }

    if (mode) {
      where.mode = mode;
    }

    if (location) {
      where.location = { contains: location };
    }

    if (cost) {
      where.cost = cost;
    }

    if (eligibility) {
      where.eligibility = { contains: eligibility };
    }

    if (search) {
      andConditions.push({
        OR: [
          { title: { contains: search } },
          { description: { contains: search } },
          { organizer: { contains: search } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    if (closingSoon) {
      const weekFromNow = new Date();
      weekFromNow.setDate(weekFromNow.getDate() + 7);
      where.deadline = { lte: weekFromNow, gte: new Date() };
    } else {
      // By default, don't show expired deadlines
      where.deadline = { gte: new Date() };
    }

    // Sorting
    let orderBy: Record<string, string> = { createdAt: "desc" };
    switch (sort) {
      case "deadline":
        orderBy = { deadline: "asc" };
        break;
      case "newest":
        orderBy = { createdAt: "desc" };
        break;
      case "prize":
        // Custom sorting would need raw query, fallback to deadline
        orderBy = { deadline: "asc" };
        break;
      case "relevance":
      default:
        orderBy = { createdAt: "desc" };
        break;
    }

    const [opportunities, total] = await Promise.all([
      db.opportunity.findMany({
        where,
        orderBy,
        skip: offset,
        take: limit,
        include: {
          source: { select: { id: true, name: true } },
        },
      }),
      db.opportunity.count({ where }),
    ]);

    // Get current user for saved status
    const token = extractTokenFromHeader(request.headers.get("authorization")) ?? undefined;
    const user = await getUserFromToken(token);

    let savedStatus: Record<string, string> = {};
    if (user) {
      const saved = await db.savedOpportunity.findMany({
        where: {
          userId: user.userId,
          opportunityId: { in: opportunities.map(o => o.id) },
        },
        select: { opportunityId: true, status: true },
      });
      savedStatus = Object.fromEntries(saved.map(s => [s.opportunityId, s.status]));
    }

    const data = opportunities.map(opp => ({
      ...opp,
      tags: JSON.parse(opp.tags),
      savedStatus: savedStatus[opp.id] || null,
      deadlineStatus: getDeadlineStatus(opp.deadline),
    }));

    return NextResponse.json({
      opportunities: data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[API] GET /api/opportunities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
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
    } = body;

    // Validate required fields
    if (!title || !description || !type || !organizer || !mode || !url) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!OPPORTUNITY_TYPES.includes(type)) {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    // Categorize
    const raw = {
      title,
      description,
      organizer,
      url,
      sourceId: "manual",
      rawDeadline: deadline,
      rawStartDate: startDate,
      rawEndDate: endDate,
    };

    const categorized = await categorizeOpportunity(raw);
    const dedupeHash = computeDedupeHash(title, organizer, categorized.deadline);

    // Check duplicate
    const existing = await db.opportunity.findUnique({ where: { dedupeHash } });
    if (existing) {
      return NextResponse.json({ error: "Duplicate opportunity" }, { status: 409 });
    }

    const opportunity = await db.opportunity.create({
      data: {
        title,
        description,
        type,
        tags: JSON.stringify(tags || categorized.tags),
        organizer,
        mode,
        location,
        eligibility,
        cost: cost || "free",
        prizeOrStipend,
        deadline: deadline ? new Date(deadline) : categorized.deadline,
        startDate: startDate ? new Date(startDate) : categorized.startDate,
        endDate: endDate ? new Date(endDate) : categorized.endDate,
        url,
        sourceId: "manual",
        status: "approved",
        dedupeHash,
      },
    });

    return NextResponse.json({
      ...opportunity,
      tags: JSON.parse(opportunity.tags),
    }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /api/opportunities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function getDeadlineStatus(deadline: Date | null): { label: string; variant: string } {
  if (!deadline) return { label: "No deadline", variant: "default" };
  const days = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { label: "Expired", variant: "destructive" };
  if (days <= 1) return { label: "Due today", variant: "destructive" };
  if (days <= 3) return { label: `In ${days} days`, variant: "destructive" };
  if (days <= 7) return { label: `In ${days} days`, variant: "warning" };
  return { label: `In ${days} days`, variant: "success" };
}