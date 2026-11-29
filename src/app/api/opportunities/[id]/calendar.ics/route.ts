import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateICal } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const opportunity = await db.opportunity.findUnique({
      where: { id },
    });

    if (!opportunity) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const icalContent = generateICal({
      id: opportunity.id,
      title: opportunity.title,
      description: opportunity.description,
      startDate: opportunity.startDate,
      endDate: opportunity.endDate,
      deadline: opportunity.deadline,
      url: opportunity.url,
      location: opportunity.location,
      organizer: opportunity.organizer,
    });

    return new NextResponse(icalContent, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${opportunity.title.replace(/[^a-z0-9]/gi, "_")}.ics"`,
      },
    });
  } catch (error) {
    console.error("[API] Calendar export error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}