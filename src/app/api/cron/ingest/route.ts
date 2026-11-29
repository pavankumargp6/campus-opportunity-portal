import { NextRequest, NextResponse } from "next/server";
import { triggerIngestion } from "@/lib/scrapers";

// Secret verification for cron job security
const CRON_SECRET = process.env.CRON_SECRET || "campus_cron_secret_2026";

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Cron] Starting scheduled ingestion...");
    const result = await triggerIngestion();

    return NextResponse.json({
      success: result.success,
      message: result.message,
      stats: result.stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Cron] Ingestion error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}