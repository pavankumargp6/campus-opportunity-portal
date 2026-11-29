import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromToken, extractTokenFromHeader } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  request.cookies.get("auth_token")?.value;

    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    // Get full user profile with interests
    const fullUser = await db.user.findUnique({
      where: { id: user.userId },
      include: {
        interests: true,
        savedOpportunities: {
          include: { opportunity: true },
          take: 5,
        },
      },
    });

    if (!fullUser) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        id: fullUser.id,
        name: fullUser.name,
        email: fullUser.email,
        role: fullUser.role,
        year: fullUser.year,
        branch: fullUser.branch,
        skillLevel: fullUser.skillLevel,
        preferredTypes: fullUser.preferredTypes ? JSON.parse(fullUser.preferredTypes) : [],
        preferredModes: fullUser.preferredModes ? JSON.parse(fullUser.preferredModes) : [],
        preferredLocations: fullUser.preferredLocations ? JSON.parse(fullUser.preferredLocations) : [],
        interests: fullUser.interests.map(i => i.tag),
        savedCount: fullUser.savedOpportunities.length,
      },
    });
  } catch (error) {
    console.error("[API] Me error:", error);
    return NextResponse.json({ user: null }, { status: 401 });
  }
}