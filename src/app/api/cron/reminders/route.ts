import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Secret verification for cron job security
const CRON_SECRET = process.env.CRON_SECRET || "campus_cron_secret_2026";

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Cron] Checking reminders...");

    const now = new Date();
    const dueReminders = await db.reminder.findMany({
      where: {
        sent: false,
        sendAt: { lte: now },
      },
      include: {
        user: true,
        opportunity: true,
      },
      take: 100,
    });

    let sent = 0;
    let failed = 0;

    for (const reminder of dueReminders) {
      try {
        // In production, send actual email here
        // For now, log to console and mark as sent
        console.log(`[Reminder] Sending ${reminder.daysBefore}-day reminder to ${reminder.user.email} for "${reminder.opportunity.title}"`);

        // Simulate email sending
        await sendReminderEmail(reminder.user.email, reminder.opportunity, reminder.daysBefore);

        await db.reminder.update({
          where: { id: reminder.id },
          data: { sent: true, sentAt: new Date() },
        });
        sent++;
      } catch (e) {
        console.error(`[Reminder] Failed to send reminder ${reminder.id}:`, e);
        failed++;
      }
    }

    return NextResponse.json({
      success: true,
      checked: dueReminders.length,
      sent,
      failed,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Cron] Reminders error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function sendReminderEmail(email: string, opportunity: { title: string; deadline: Date | null; url: string }, daysBefore: number) {
  // In production, integrate with Resend, Nodemailer, SendGrid, etc.
  // For development, just log
  const deadlineStr = opportunity.deadline ? new Date(opportunity.deadline).toLocaleDateString() : "TBA";

  const subject = `Reminder: ${opportunity.title} deadline in ${daysBefore} day${daysBefore > 1 ? "s" : ""}`;
  const html = `
    <h2>${subject}</h2>
    <p>Hi there,</p>
    <p>This is a reminder that <strong>${opportunity.title}</strong> has a deadline in ${daysBefore} day${daysBefore > 1 ? "s" : ""} (${deadlineStr}).</p>
    <p><a href="${opportunity.url}">View Opportunity →</a></p>
    <hr>
    <p style="color: #666; font-size: 12px;">You're receiving this because you saved this opportunity on Campus Opportunity Portal.</p>
  `;

  console.log(`[Email] To: ${email}\nSubject: ${subject}\n${html}`);

  // TODO: Replace with actual email sending
  // await resend.emails.send({ from: "noreply@campus.edu", to: email, subject, html });
}