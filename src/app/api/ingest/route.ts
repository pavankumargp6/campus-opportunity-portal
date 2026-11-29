import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUserFromToken, extractTokenFromHeader, requireAdmin } from "@/lib/auth";
import { triggerIngestion, createOpportunityManually, bulkImportFromCSV } from "@/lib/scrapers";

export async function POST(request: NextRequest) {
  try {
    const token = extractTokenFromHeader(request.headers.get("authorization")) ||
                  (request.cookies.get("auth_token")?.value ?? null);

    const admin = requireAdmin(token);

    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      // CSV upload
      const formData = await request.formData();
      const file = formData.get("file") as File;

      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      if (!file.name.endsWith(".csv")) {
        return NextResponse.json({ error: "File must be CSV" }, { status: 400 });
      }

      const csvContent = await file.text();
      const result = await bulkImportFromCSV(csvContent, admin.userId);

      return NextResponse.json(result);
    } else {
      // Manual opportunity creation or trigger ingestion
      const body = await request.json();
      const { action, ...data } = body;

      if (action === "trigger") {
        const result = await triggerIngestion();
        return NextResponse.json(result);
      }

      if (action === "create") {
        const opportunity = await createOpportunityManually({
          ...data,
          adminId: admin.userId,
        });
        return NextResponse.json({ ...opportunity, tags: JSON.parse(opportunity.tags) }, { status: 201 });
      }

      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: error.message }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    console.error("[API] Ingest POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}