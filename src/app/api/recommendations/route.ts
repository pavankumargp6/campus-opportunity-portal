import { NextRequest, NextResponse } from "next/server";
import { getPersonalizedFeed, generateRecommendationExplanation } from "@/lib/recommendations";
import { getUserFromToken, extractTokenFromHeader } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  request.cookies.get("auth_token")?.value;

    const user = await getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
    const offset = parseInt(searchParams.get("offset") || "0");

    const recommendations = await getPersonalizedFeed(user.userId, limit, offset);

    const data = recommendations.map(opp => ({
      ...opp,
      tags: opp.tags,
      deadlineStatus: getDeadlineStatus(opp.deadline),
      explanation: generateRecommendationExplanation(opp),
    }));

    return NextResponse.json({
      recommendations: data,
      pagination: { limit, offset },
    });
  } catch (error) {
    console.error("[API] Recommendations error:", error);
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