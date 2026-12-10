import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getStoreSettings } from "@/lib/storeSettings";
import { supabaseAdmin } from "@/lib/supabase";
import { sendTelegramNotification } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      orderId,
      customerEmail,
      customerName,
      trackingNumber,
      courier,
      itemsDescription,
      shippingAddress,
      customMessage,
    } = body;

    if (!orderId || !customerEmail || !trackingNumber) {
      return NextResponse.json(
        { error: "orderId, customerEmail, and trackingNumber are required" },
        { status: 400 }
      );
    }

    const settings = await getStoreSettings();
    const tpl = settings.emailTemplate;
    const storefrontUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://glorious-lightpink-gaur-13.hostingersite.com";
    const trackingPortalUrl = `${storefrontUrl}/track?consignment=${encodeURIComponent(trackingNumber)}`;

    const effectiveCourier = courier || settings.shipping.defaultCourier || "Royal Mail Tracked 24";
    const effectiveCustomerName = customerName || "Valued Client";

    // Dynamic tag replacement function
    const replaceTags = (text: string) => {
      if (!text) return "";
      return text
        .replace(/\{customer_name\}/gi, effectiveCustomerName)
        .replace(/\{order_id\}/gi, `#${orderId.slice(0, 8)}`)
        .replace(/\{tracking_number\}/gi, trackingNumber)
        .replace(/\{courier\}/gi, effectiveCourier)
        .replace(/\{items\}/gi, itemsDescription || "S4 HEL Eyelash Growth Serum")
        .replace(/\{delivery_address\}/gi, shippingAddress || "Registered Destination")
        .replace(/\{tracking_url\}/gi, trackingPortalUrl)
        .replace(/\{batch_number\}/gi, settings.inventory.batchNumber || "BATCH #04-CH")
        .replace(/\{concierge_phone\}/gi, tpl.conciergePhone || "+44 7477 218671");
    };

    const emailSubject = replaceTags(
      tpl.subject || `Your S4 HEL London Atelier Order Has Been Dispatched • Consignment #${trackingNumber}`
    );

    const greeting = replaceTags(tpl.greetingTemplate || "Dear {customer_name},");
    const dynamicBody = customMessage
      ? customMessage.replace(/\n/g, "<br/>")
      : replaceTags(tpl.bodyText || "").replace(/\n/g, "<br/>");
    const signoff = replaceTags(tpl.signoff || "").replace(/\n/g, "<br/>");
    const footerLegal = (tpl.footerLegal || "").replace(/\n/g, "<br/>");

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
      <p class="message">
        ${dynamicBody}
      </p>

      <div class="card">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6B7280; font-weight: 700;">Courier Service</div>
        <div style="font-size: 14px; font-weight: 700; color: #111827; margin-bottom: 12px;">${effectiveCourier}</div>

        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6B7280; font-weight: 700;">Tracking Number / Consignment</div>
        <div class="tracking-code">${trackingNumber}</div>

        ${itemsDescription ? `<div style="font-size: 12px; color: #4B5563; margin-top: 12px;"><b>Items:</b> ${itemsDescription}</div>` : ""}
        ${shippingAddress ? `<div style="font-size: 12px; color: #4B5563; margin-top: 4px;"><b>Destination:</b> ${shippingAddress}</div>` : ""}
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
      ${footerLegal}
    </div>
  </div>
</body>
</html>
    `.trim();

    let emailSent = false;
    let emailStatusMessage = "";

    const hasSmtpConfig =
      settings.smtp?.host &&
      settings.smtp?.user &&
      settings.smtp?.pass;

    if (hasSmtpConfig) {
      try {
        const transporter = nodemailer.createTransport({
          host: settings.smtp.host,
          port: Number(settings.smtp.port) || 465,
          secure: Boolean(settings.smtp.secure),
          auth: {
            user: settings.smtp.user,
            pass: settings.smtp.pass,
          },
        });

        await transporter.sendMail({
          from: `"${settings.smtp.fromName || "S4 HEL London Atelier"}" <${settings.smtp.fromEmail || settings.smtp.user}>`,
          to: customerEmail,
          replyTo: settings.smtp.replyTo || settings.smtp.fromEmail,
          subject: emailSubject,
          html: htmlBody,
        });

        emailSent = true;
        emailStatusMessage = `Sent via SMTP to ${customerEmail}`;
      } catch (smtpErr: unknown) {
        console.error("[Email API] SMTP error:", smtpErr);
        emailSent = false;
        emailStatusMessage = `SMTP Failed: ${smtpErr instanceof Error ? smtpErr.message : String(smtpErr)}`;
      }
    } else {
      emailSent = true;
      emailStatusMessage = `Simulated dispatch: Business SMTP is not configured yet. (Preview prepared for ${customerEmail})`;
    }

    // Update order in Supabase
    try {
      await supabaseAdmin
        .from("orders")
        .update({
          status: "shipped",
          tracking_number: trackingNumber,
          courier: effectiveCourier,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId);
    } catch (dbErr) {
      console.error("[Email API] Database update error:", dbErr);
    }

    // Telegram Notification
    const telegramText = `
🚀 <b>ORDER DISPATCH CONFIRMED & NOTIFIED</b>
━━━━━━━━━━━━━━━━━━━━
👤 <b>Customer:</b> ${effectiveCustomerName}
✉️ <b>Email:</b> ${customerEmail}
📦 <b>Tracking ID:</b> <code>${trackingNumber}</code>
🚚 <b>Courier:</b> ${effectiveCourier}
🔗 <b>Portal:</b> <a href="${trackingPortalUrl}">Live Tracking</a>
✉️ <b>Email Dispatch:</b> ${emailStatusMessage}
━━━━━━━━━━━━━━━━━━━━
⚡ <i>S4 HEL London Atelier Standalone Admin Engine</i>
    `.trim();

    await sendTelegramNotification(telegramText);

    return NextResponse.json({
      success: true,
      emailSent,
      emailStatus: emailStatusMessage,
      trackingNumber,
      courier: effectiveCourier,
      trackingPortalUrl,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
