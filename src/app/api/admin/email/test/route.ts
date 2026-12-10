import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getStoreSettings } from "@/lib/storeSettings";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { testEmail, templateOverride, smtpOverride } = body;

    if (!testEmail) {
      return NextResponse.json({ error: "Test email address is required" }, { status: 400 });
    }

    const settings = await getStoreSettings();
    const smtp = smtpOverride || settings.smtp;
    const tpl = templateOverride || settings.emailTemplate;

    if (!smtp?.host || !smtp?.user || !smtp?.pass) {
      return NextResponse.json(
        {
          error: "SMTP server credentials incomplete. Please configure Host, User, and Password first.",
        },
        { status: 400 }
      );
    }

    const storefrontUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://glorious-lightpink-gaur-13.hostingersite.com";
    const sampleTracking = "RM789234112GB";
    const trackingPortalUrl = `${storefrontUrl}/track?consignment=${sampleTracking}`;

    const replaceTags = (text: string) => {
      if (!text) return "";
      return text
        .replace(/\{customer_name\}/gi, "Lady Charlotte Kensington")
        .replace(/\{order_id\}/gi, "#5657617e")
        .replace(/\{tracking_number\}/gi, sampleTracking)
        .replace(/\{courier\}/gi, "Royal Mail Tracked 24")
        .replace(/\{items\}/gi, "2x Duo Radiance Ritual (2x 3ml)")
        .replace(/\{total_price\}/gi, "£70.00")
        .replace(/\{delivery_address\}/gi, "45 Park Lane, Mayfair, London W1K 1PN, United Kingdom")
        .replace(/\{tracking_url\}/gi, trackingPortalUrl)
        .replace(/\{batch_number\}/gi, settings.inventory.batchNumber || "BATCH #04-CH")
        .replace(/\{concierge_phone\}/gi, tpl.conciergePhone || "+44 7477 218671");
    };

    const subject = replaceTags(tpl.subject || "TEST: S4 HEL London Atelier Dispatch Notification");
    const greeting = replaceTags(tpl.greetingTemplate || "Dear {customer_name},");
    const bodyText = replaceTags(tpl.bodyText || "").replace(/\n/g, "<br/>");
    const signoff = replaceTags(tpl.signoff || "").replace(/\n/g, "<br/>");

    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>S4 HEL London Atelier - Dispatch Notification</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0B0F19; margin: 0; padding: 40px 10px; color: #111827; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.2); border: 1px solid #E5E7EB; }
    .header { background: linear-gradient(135deg, #0B0F19 0%, #1A2234 100%); padding: 36px 30px; text-align: center; color: #ffffff; }
    .badge { display: inline-block; padding: 4px 14px; border-radius: 9999px; background: rgba(217, 119, 6, 0.2); border: 1px solid rgba(245, 158, 11, 0.4); color: #FBBF24; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px; }
    .title { font-size: 22px; font-weight: 800; letter-spacing: 0.05em; margin: 0; color: #ffffff; }
    .subtitle { font-size: 12px; color: #9CA3AF; margin-top: 6px; letter-spacing: 0.15em; }
    .content { padding: 36px 30px; }
    .greeting { font-size: 16px; font-weight: 700; color: #111827; margin-bottom: 16px; }
    .message { font-size: 14px; line-height: 1.7; color: #374151; margin-bottom: 24px; }
    .card { background: #F9FAFB; border-radius: 14px; border: 1px solid #E5E7EB; padding: 20px; margin-bottom: 24px; }
    .tracking-code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 18px; font-weight: 800; color: #D97706; letter-spacing: 0.08em; }
    .btn { display: inline-block; background: #0B0F19; color: #FBBF24 !important; font-weight: 700; font-size: 13px; text-decoration: none; padding: 14px 28px; border-radius: 12px; text-transform: uppercase; letter-spacing: 0.08em; margin-top: 10px; border: 1px solid #D97706; }
    .signoff { font-size: 13px; font-weight: 600; color: #4B5563; line-height: 1.6; margin-top: 24px; padding-top: 16px; border-top: 1px solid #F3F4F6; }
    .footer { background: #F3F4F6; padding: 24px 30px; text-align: center; font-size: 11px; color: #6B7280; border-top: 1px solid #E5E7EB; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">${tpl.badgeText || "Priority Atelier Dispatch"}</div>
      <h1 class="title">${tpl.headline || "S4 HEL LONDON ATELIER"}</h1>
      <p class="subtitle">${tpl.subtitle || "MAYFAIR • LONDON • W1K 3QA"}</p>
    </div>
    <div class="content">
      <div class="greeting">${greeting}</div>
      <div class="message">${bodyText}</div>

      <div class="card">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6B7280; font-weight: 700;">Courier Service</div>
        <div style="font-size: 14px; font-weight: 700; color: #111827; margin-bottom: 12px;">Royal Mail Tracked 24</div>

        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6B7280; font-weight: 700;">Tracking Number / Consignment</div>
        <div class="tracking-code">${sampleTracking}</div>

        <div style="font-size: 12px; color: #4B5563; margin-top: 12px;"><b>Items:</b> 2x Duo Radiance Ritual (2x 3ml)</div>
        <div style="font-size: 12px; color: #4B5563; margin-top: 4px;"><b>Destination:</b> 45 Park Lane, Mayfair, London W1K 1PN</div>
        <div style="font-size: 12px; color: #4B5563; margin-top: 4px;"><b>Swiss Batch:</b> ${settings.inventory.batchNumber || "BATCH #04-CH"}</div>
        
        <div style="margin-top: 20px; text-align: center;">
          <a href="${trackingPortalUrl}" class="btn" target="_blank">${tpl.trackingButtonText || "Track Consignment Live"}</a>
        </div>
      </div>

      <div class="signoff">${signoff}</div>

      <p style="font-size: 11px; color: #9CA3AF; margin-top: 20px;">
        Mayfair Concierge Advisory: <a href="https://wa.me/447477218671" style="color: #D97706; text-decoration: underline;">${tpl.conciergePhone || "+44 7477 218671"}</a>
      </p>
    </div>
    <div class="footer">
      ${(tpl.footerLegal || "").replace(/\n/g, "<br/>")}
    </div>
  </div>
</body>
</html>
    `.trim();

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: Number(smtp.port) || 465,
      secure: Boolean(smtp.secure),
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
    });

    await transporter.sendMail({
      from: `"${smtp.fromName || "S4 HEL London Atelier"}" <${smtp.fromEmail || smtp.user}>`,
      to: testEmail,
      replyTo: smtp.replyTo || smtp.fromEmail || smtp.user,
      subject,
      html: htmlBody,
    });

    return NextResponse.json({
      success: true,
      message: `Test dispatch email successfully transmitted to ${testEmail}!`,
    });
  } catch (err: unknown) {
    console.error("[Email Test API] Error:", err);
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
