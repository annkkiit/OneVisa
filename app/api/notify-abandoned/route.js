import { Resend } from "resend";
import { NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);
const NOTIFY_EMAILS = ["vatsshivam99@gmail.com", "ankit2019j@gmail.com"];

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, phone, email, country, step, updatedAt, draftId } = body;

    if (!name && !phone && !email) {
      return NextResponse.json({ error: "No contact info" }, { status: 400 });
    }

    const stepLabels = ["Personal Info", "Travel Details", "Documents", "Review & Pay"];
    const stepName = stepLabels[step] || `Step ${(step || 0) + 1}`;
    const waLink = phone
      ? `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi ${(name || "").split(" ")[0] || "there"}, I noticed you started your ${country || ""} visa application on OneVisa but didn't complete it. Can I help you finish?`)}`
      : null;

    const html = `
      <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <h2 style="color:#1e3a5f;margin-bottom:4px">Abandoned Application Alert</h2>
        <p style="color:#64748b;font-size:14px;margin-top:0">A user left their visa application without completing payment.</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0">
          <tr><td style="padding:8px 12px;border:1px solid #e2dfd9;font-weight:600;width:140px">Name</td><td style="padding:8px 12px;border:1px solid #e2dfd9">${name || "—"}</td></tr>
          <tr><td style="padding:8px 12px;border:1px solid #e2dfd9;font-weight:600">Phone</td><td style="padding:8px 12px;border:1px solid #e2dfd9">${phone || "—"}</td></tr>
          <tr><td style="padding:8px 12px;border:1px solid #e2dfd9;font-weight:600">Email</td><td style="padding:8px 12px;border:1px solid #e2dfd9">${email || "—"}</td></tr>
          <tr><td style="padding:8px 12px;border:1px solid #e2dfd9;font-weight:600">Country</td><td style="padding:8px 12px;border:1px solid #e2dfd9">${country || "—"}</td></tr>
          <tr><td style="padding:8px 12px;border:1px solid #e2dfd9;font-weight:600">Stopped At</td><td style="padding:8px 12px;border:1px solid #e2dfd9">${stepName}</td></tr>
          <tr><td style="padding:8px 12px;border:1px solid #e2dfd9;font-weight:600">Last Active</td><td style="padding:8px 12px;border:1px solid #e2dfd9">${updatedAt ? new Date(updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—"}</td></tr>
        </table>
        ${waLink ? `<a href="${waLink}" style="display:inline-block;padding:12px 24px;background:#25D366;color:white;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px">Message on WhatsApp →</a>` : ""}
        <p style="color:#94a3b8;font-size:12px;margin-top:24px">Sent from OneVisa Admin · <a href="https://getonevisa.com/admin" style="color:#2563eb">View all abandoned applications →</a></p>
      </div>
    `;

    await resend.emails.send({
      from: "OneVisa Alerts <onboarding@resend.dev>",
      to: NOTIFY_EMAILS,
      subject: `🚨 Abandoned: ${name || phone || "Unknown"} — ${country || "Unknown"} visa`,
      html,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    // Log full error server-side only. Never echo err.message to the client —
    // it can leak stack traces, env hints, or credential fragments.
    console.error("Notify abandoned error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
