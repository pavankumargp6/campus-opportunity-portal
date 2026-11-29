import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromToken, extractTokenFromHeader } from "@/lib/auth";

const VALID_TAGS = [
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

const VALID_TYPES = [
  "Hackathon",
  "Coding Contest",
  "Internship",
  "Workshop",
  "Scholarship",
  "Technical Event/Conference",
];

const VALID_MODES = ["online", "offline", "hybrid"];

export async function POST(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  request.cookies.get("auth_token")?.value;

    const user = await getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      interests,
      skillLevel,
      year,
      branch,
      preferredTypes,
      preferredModes,
      preferredLocations,
    } = body;

    // Validate interests
    const validInterests = (interests || []).filter((tag: string) => VALID_TAGS.includes(tag));

    // Validate types
    const validTypes = (preferredTypes || []).filter((t: string) => VALID_TYPES.includes(t));

    // Validate modes
    const validModes = (preferredModes || []).filter((m: string) => VALID_MODES.includes(m));

    // Update user
    const updatedUser = await db.user.update({
      where: { id: user.userId },
      data: {
        skillLevel: skillLevel || null,
        year: year || null,
        branch: branch || null,
        preferredTypes: JSON.stringify(validTypes),
        preferredModes: JSON.stringify(validModes),
        preferredLocations: JSON.stringify(preferredLocations || []),
      },
    });

    // Update interests (replace all)
    await db.interest.deleteMany({ where: { userId: user.userId } });
    if (validInterests.length > 0) {
      await db.interest.createMany({
        data: validInterests.map((tag: string) => ({
          userId: user.userId,
          tag,
        })),
      });
    }

    return NextResponse.json({
      success: true,
      user: {
        ...updatedUser,
        preferredTypes: JSON.parse(updatedUser.preferredTypes || "[]"),
        preferredModes: JSON.parse(updatedUser.preferredModes || "[]"),
        preferredLocations: JSON.parse(updatedUser.preferredLocations || "[]"),
        interests: validInterests,
      },
    });
  } catch (error) {
    console.error("[API] Onboarding error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  request.cookies.get("auth_token")?.value;

    const user = await getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const fullUser = await db.user.findUnique({
      where: { id: user.userId },
      include: { interests: true },
    });

    if (!fullUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      validTags: VALID_TAGS,
      validTypes: VALID_TYPES,
      validModes: VALID_MODES,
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
      },
    });
  } catch (error) {
    console.error("[API] Get onboarding error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}