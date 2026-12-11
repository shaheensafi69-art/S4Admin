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
    const storefrontUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000";
    const trackingPortalUrl = `${storefrontUrl}/track?consignment=${encodeURIComponent(trackingNumber)}`;

    const effectiveCourier = courier || settings.shipping.defaultCourier || "Royal Mail Tracked 24";

    const emailSubject = `Your S4 HEL London Atelier Order Has Been Dispatched • Consignment #${trackingNumber}`;

    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>S4 HEL London Atelier - Dispatch Notification</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8F8FA; margin: 0; padding: 40px 10px; color: #111827; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.06); border: 1px solid #E5E7EB; }
    .header { background: linear-gradient(135deg, #18181B 0%, #27272A 100%); padding: 40px 30px; text-align: center; color: #ffffff; }
    .badge { display: inline-block; padding: 4px 14px; border-radius: 9999px; background: rgba(217, 119, 6, 0.2); border: 1px solid rgba(245, 158, 11, 0.4); color: #FBBF24; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px; }
    .title { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; margin: 0; color: #ffffff; }
    .subtitle { font-size: 13px; color: #9CA3AF; margin-top: 6px; letter-spacing: 0.05em; }
    .content { padding: 36px 30px; }
    .greeting { font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 16px; }
    .message { font-size: 14px; line-height: 1.6; color: #4B5563; margin-bottom: 24px; }
    .card { background: #F9FAFB; border-radius: 14px; border: 1px solid #E5E7EB; padding: 20px; margin-bottom: 24px; }
    .tracking-code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 18px; font-weight: 800; color: #D97706; letter-spacing: 0.08em; }
    .btn { display: inline-block; background: #D97706; color: #ffffff !important; font-weight: 700; font-size: 13px; text-decoration: none; padding: 14px 28px; border-radius: 12px; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 10px; }
    .footer { background: #F3F4F6; padding: 24px 30px; text-align: center; font-size: 11px; color: #6B7280; border-top: 1px solid #E5E7EB; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">Royal Mail Priority Dispatch</div>
      <h1 class="title">S4 HEL LONDON ATELIER</h1>
      <p class="subtitle">MAYFAIR • LONDON • W1K 3QA</p>
    </div>
    <div class="content">
      <div class="greeting">Dear ${customerName || "Valued Client"},</div>
      <p class="message">
        ${
          customMessage ||
          "We are pleased to inform you that your bespoke S4 HEL Eyelash Growth Serum formulation has been meticulously inspected, hand-packed in our luxury obsidian presentation box, and handed over to the courier."
        }
      </p>

      <div class="card">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6B7280; font-weight: 700;">Courier Service</div>
        <div style="font-size: 14px; font-weight: 700; color: #111827; margin-bottom: 12px;">${effectiveCourier}</div>

        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6B7280; font-weight: 700;">Tracking Number / Consignment</div>
        <div class="tracking-code">${trackingNumber}</div>

        ${itemsDescription ? `<div style="font-size: 12px; color: #4B5563; margin-top: 12px;"><b>Items:</b> ${itemsDescription}</div>` : ""}
        ${shippingAddress ? `<div style="font-size: 12px; color: #4B5563; margin-top: 4px;"><b>Destination:</b> ${shippingAddress}</div>` : ""}
        
        <div style="margin-top: 20px; text-align: center;">
          <a href="${trackingPortalUrl}" class="btn" target="_blank">Track Consignment Live</a>
        </div>
      </div>

      <p class="message" style="font-size: 12px; color: #6B7280;">
        If you have questions regarding your delivery or application protocol, our Mayfair Concierge Desk is available at 
        <a href="https://wa.me/447477218671" style="color: #D97706; text-decoration: underline;">+44 7477 218671</a>.
      </p>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} S4 HEL BEAUTY SERUMS LTD. Company No: 17066118. Registered in England & Wales.<br/>
      Registered Office: 2nd Floor College House, 17 King Edwards Road, Ruislip, England, HA4 7AE. Director: Sahel Salem.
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
          port: settings.smtp.port,
          secure: settings.smtp.secure,
          auth: {
            user: settings.smtp.user,
            pass: settings.smtp.pass,
          },
        });

        await transporter.sendMail({
          from: `"${settings.smtp.fromName}" <${settings.smtp.fromEmail}>`,
          to: customerEmail,
          replyTo: settings.smtp.replyTo,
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
👤 <b>Customer:</b> ${customerName || "VIP Client"}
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
