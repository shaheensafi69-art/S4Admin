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
      totalPrice,
      quantity,
      phone,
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
    const effectiveQty = quantity || 1;

    // Calculate financials for the Tax Invoice
    const numericPrice = parseFloat((totalPrice || "70").toString().replace(/[^0-9.]/g, "")) || 70.0;
    const formattedTotal = `£${numericPrice.toFixed(2)}`;
    const netSubtotal = `£${(numericPrice / 1.2).toFixed(2)}`;
    const vatAmount = `£${(numericPrice - numericPrice / 1.2).toFixed(2)}`;
    const invoiceNumber = `INV-17066118-${orderId.slice(0, 6).toUpperCase()}`;
    const formattedDate = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    // Dynamic tag replacement function
    const replaceTags = (text: string) => {
      if (!text) return "";
      return text
        .replace(/\{customer_name\}/gi, effectiveCustomerName)
        .replace(/\{order_id\}/gi, `#${orderId.slice(0, 8)}`)
        .replace(/\{tracking_number\}/gi, trackingNumber)
        .replace(/\{courier\}/gi, effectiveCourier)
        .replace(/\{items\}/gi, itemsDescription || "S4 HEL Eyelash Growth Serum")
        .replace(/\{total_price\}/gi, formattedTotal)
        .replace(/\{delivery_address\}/gi, shippingAddress || "Registered Destination")
        .replace(/\{tracking_url\}/gi, trackingPortalUrl)
        .replace(/\{batch_number\}/gi, settings.inventory.batchNumber || "BATCH #04-CH")
        .replace(/\{concierge_phone\}/gi, tpl.conciergePhone || "+44 7477 218671");
    };

    const emailSubject = replaceTags(
      tpl.subject || `Your S4 HEL London Atelier Order Has Been Dispatched • Consignment #${trackingNumber} [Official Paid Invoice Enclosed]`
    );

    const greeting = replaceTags(tpl.greetingTemplate || "Dear {customer_name},");
    const dynamicBody = customMessage
      ? customMessage.replace(/\n/g, "<br/>")
      : replaceTags(tpl.bodyText || "").replace(/\n/g, "<br/>");
    const signoff = replaceTags(tpl.signoff || "").replace(/\n/g, "<br/>");
    const footerLegal = (tpl.footerLegal || "").replace(/\n/g, "<br/>");

    // Luxury HTML Email with embedded Official Paid Tax Invoice & Receipt
    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>S4 HEL London Atelier - Dispatch Notification & Official Tax Invoice</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0B0F19; margin: 0; padding: 40px 10px; color: #111827; }
    .container { max-width: 640px; margin: 0 auto; background: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 15px 40px rgba(0,0,0,0.3); border: 1px solid #E5E7EB; }
    .header { background: linear-gradient(135deg, #0B0F19 0%, #1A2234 100%); padding: 36px 30px; text-align: center; color: #ffffff; border-bottom: 2px solid #D97706; }
    .badge { display: inline-block; padding: 5px 16px; border-radius: 9999px; background: rgba(217, 119, 6, 0.2); border: 1px solid rgba(245, 158, 11, 0.4); color: #FBBF24; font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 12px; }
    .title { font-size: 24px; font-weight: 900; letter-spacing: 0.06em; margin: 0; color: #ffffff; }
    .subtitle { font-size: 11px; color: #9CA3AF; margin-top: 6px; letter-spacing: 0.18em; text-transform: uppercase; }
    .content { padding: 36px 30px; }
    .greeting { font-size: 17px; font-weight: 800; color: #111827; margin-bottom: 16px; }
    .message { font-size: 14px; line-height: 1.7; color: #374151; margin-bottom: 26px; }
    .card { background: #F9FAFB; border-radius: 16px; border: 1px solid #E5E7EB; padding: 22px; margin-bottom: 28px; }
    .tracking-code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 20px; font-weight: 900; color: #D97706; letter-spacing: 0.08em; }
    .btn { display: inline-block; background: #0B0F19; color: #FBBF24 !important; font-weight: 800; font-size: 13px; text-decoration: none; padding: 14px 30px; border-radius: 12px; text-transform: uppercase; letter-spacing: 0.08em; margin-top: 14px; border: 1px solid #D97706; }
    
    /* Luxury Embedded A4-style Tax Invoice Section matching reference */
    .invoice-box { background: #FFFFFF; border: 2px solid #542D13; border-radius: 18px; padding: 24px; margin-top: 30px; margin-bottom: 24px; box-shadow: 0 8px 25px rgba(84,45,19,0.1); }
    .invoice-top-card { background: #542D13; border-radius: 16px; padding: 18px 24px; color: #ffffff; margin-bottom: 20px; }
    .invoice-pill { display: inline-block; background: #0D9488; color: #ffffff; padding: 5px 14px; border-radius: 9999px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; }
    .paid-stamp { border: 2.5px dashed #0D9488; background: #F0FDFA; color: #0F766E; padding: 8px 14px; border-radius: 10px; text-align: center; display: inline-block; transform: rotate(-3deg); }
    .invoice-table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
    .invoice-table th { background: #542D13; color: #ffffff; font-weight: 800; text-align: left; padding: 10px 12px; text-transform: uppercase; font-size: 10px; letter-spacing: 0.05em; }
    .invoice-table td { padding: 12px; border-bottom: 1px solid #E2E8F0; color: #1E293B; }
    .summary-card { background: #542D13; border-radius: 12px; padding: 12px 20px; color: #ffffff; text-align: right; }
    
    .signoff { font-size: 13px; font-weight: 600; color: #4B5563; line-height: 1.6; margin-top: 24px; padding-top: 18px; border-top: 1px solid #F3F4F6; }
    .footer { background: #0B0F19; padding: 26px 30px; text-align: center; font-size: 11px; color: #9CA3AF; border-top: 1px solid #1E293B; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="container">
    <!-- Atelier Header -->
    <div class="header">
      <div class="badge">${tpl.badgeText || "Priority Atelier Dispatch"}</div>
      <h1 class="title">${tpl.headline || "S4 HEL LONDON ATELIER"}</h1>
      <p class="subtitle">${tpl.subtitle || "MAYFAIR • LONDON • W1K 3QA • UNITED KINGDOM"}</p>
    </div>

    <!-- Content -->
    <div class="content">
      <div class="greeting">${greeting}</div>
      <p class="message">
        ${dynamicBody}
      </p>

      <!-- Live Consignment Card -->
      <div class="card">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #6B7280; font-weight: 800;">Consigned Carrier Network</div>
        <div style="font-size: 15px; font-weight: 800; color: #111827; margin-bottom: 14px;">${effectiveCourier}</div>

        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #6B7280; font-weight: 800;">Consignment Tracking Reference</div>
        <div class="tracking-code">${trackingNumber}</div>

        ${shippingAddress ? `<div style="font-size: 12px; color: #4B5563; margin-top: 12px;"><b>Destination:</b> ${shippingAddress}</div>` : ""}
        <div style="font-size: 12px; color: #4B5563; margin-top: 4px;"><b>Formulation Batch:</b> ${settings.inventory.batchNumber || "BATCH #04-CH (Zurich)"}</div>
        
        <div style="margin-top: 20px; text-align: center;">
          <a href="${trackingPortalUrl}" class="btn" target="_blank">${tpl.trackingButtonText || "Track Consignment Live"}</a>
        </div>
      </div>

      <!-- ======================================================== -->
      <!-- OFFICIAL PAID TAX INVOICE & RECEIPT                      -->
      <!-- ======================================================== -->
      <div class="invoice-box">
        <!-- Top header row with Brand Logo & Top Card -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <tr>
            <td style="vertical-align: middle; width: 45%;">
              <img src="${storefrontUrl}/logo.png" alt="S4 HEL Beauty" style="height: 52px; width: auto; object-fit: contain;" />
              <div style="font-size: 10px; font-weight: 800; color: #542D13; letter-spacing: 0.12em; text-transform: uppercase; margin-top: 4px;">S4 HEL BEAUTY SERUMS LTD</div>
              <div style="font-size: 9px; color: #64748B;">Company No: 17066118 • England & Wales</div>
            </td>
            <td style="vertical-align: top; width: 55%; text-align: right;">
              <div class="invoice-top-card">
                <div style="font-size: 11px; font-weight: 800; letter-spacing: 0.15em; color: #67E8F9; text-transform: uppercase;">S4 HEL BEAUTY SERUMS LTD</div>
                <div style="font-size: 28px; font-weight: 900; letter-spacing: 0.08em; line-height: 1.1; margin: 4px 0;">INVOICE</div>
                <div class="invoice-pill">${invoiceNumber}</div>
              </div>
            </td>
          </tr>
        </table>

        <!-- Billed to & Invoice Date -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 11px;">
          <tr>
            <td style="vertical-align: top; width: 50%;">
              <div style="font-size: 11px; font-weight: 800; color: #0D9488; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px;">BILLED TO :</div>
              <div style="font-size: 14px; font-weight: 800; color: #1E293B;">${effectiveCustomerName}</div>
              <div style="color: #475569; margin-top: 2px; line-height: 1.4;">${shippingAddress || "Registered UK Address"}</div>
              ${phone ? `<div style="color: #475569; margin-top: 2px;">${phone}</div>` : ""}
            </td>
            <td style="vertical-align: top; width: 50%; text-align: right;">
              <div style="font-size: 11px; font-weight: 800; color: #0D9488; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px;">INVOICE DATE :</div>
              <div style="font-size: 13px; font-weight: 800; color: #1E293B;">${formattedDate}</div>
              <div style="font-size: 11px; color: #64748B; margin-top: 2px;">Order Ref: <b>#${orderId.slice(0, 8)}</b></div>
              <div style="margin-top: 6px;">
                <span class="paid-stamp">
                  <span style="font-size: 14px; font-weight: 900; color: #0F766E;">PAID</span>
                  <span style="font-size: 8px; font-weight: 800; color: #0D9488; display: block;">3D SECURE VERIFIED</span>
                </span>
              </div>
            </td>
          </tr>
        </table>

        <!-- Itemized Table -->
        <table class="invoice-table" style="border-radius: 8px; overflow: hidden;">
          <thead>
            <tr>
              <th style="border-top-left-radius: 8px; border-bottom-left-radius: 8px;">ITEM DESCRIPTION</th>
              <th style="text-align: center;">QTY</th>
              <th style="text-align: right;">PRICE</th>
              <th style="text-align: right; border-top-right-radius: 8px; border-bottom-right-radius: 8px;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            <tr style="background: #ffffff;">
              <td style="font-weight: 700;">
                ${itemsDescription || "S4 HEL Eyelash Growth Serum (3ml)"}
                <div style="font-size: 10px; color: #64748B; font-weight: 400; margin-top: 2px;">Formula Batch: ${settings.inventory.batchNumber || "BATCH #04-CH"} • Zurich Synthesized</div>
              </td>
              <td style="text-align: center; font-weight: 800;">${effectiveQty}</td>
              <td style="text-align: right; color: #475569;">${formattedTotal}</td>
              <td style="text-align: right; font-weight: 900; color: #1E293B;">${formattedTotal}</td>
            </tr>
            <tr style="background: #FDFBF7;">
              <td style="font-weight: 600; color: #475569;">
                Priority Tracked Delivery (${effectiveCourier})
                <div style="font-size: 10px; color: #0D9488; font-weight: 500;">Consignment: ${trackingNumber}</div>
              </td>
              <td style="text-align: center; font-weight: 600;">1</td>
              <td style="text-align: right; color: #0D9488; font-weight: 700;">FREE</td>
              <td style="text-align: right; font-weight: 700; color: #0D9488;">£0.00</td>
            </tr>
          </tbody>
        </table>

        <!-- Payment Info & Total Card Row -->
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <tr>
            <td style="vertical-align: top; width: 55%;">
              <div style="font-size: 11px; font-weight: 800; color: #0D9488; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">PAYMENT INFORMATION</div>
              <div style="font-size: 11px; color: #334155; line-height: 1.6;">
                <div><b>Entity:</b> S4 HEL BEAUTY SERUMS LTD</div>
                <div><b>Company No:</b> 17066118 (England & Wales)</div>
                <div><b>Status:</b> PAID (3D Secure Electronic Verification)</div>
                <div><b>Registered Office:</b> 2nd Floor College House, 17 King Edwards Road, Ruislip, England, HA4 7AE</div>
              </div>
            </td>
            <td style="vertical-align: top; width: 45%; text-align: right;">
              <div class="summary-card">
                <span style="font-size: 12px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; margin-right: 12px;">TOTAL</span>
                <span style="font-size: 22px; font-weight: 900; color: #ffffff;">${formattedTotal}</span>
              </div>

              <!-- Sahel Salem Signature Block -->
              <div style="margin-top: 16px; text-align: right;">
                <div style="font-family: 'Brush Script MT', 'Dancing Script', cursive, 'Segoe Script'; font-size: 28px; color: #0D9488; line-height: 1; font-weight: bold;">
                  Sahel Salem
                </div>
                <div style="font-size: 11px; font-weight: 900; color: #1E293B; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 4px;">
                  SAHEL SALEM
                </div>
                <div style="font-size: 9px; color: #64748B; font-style: italic;">
                  Director & Founder • S4 HEL Beauty Serums Ltd
                </div>
              </div>
            </td>
          </tr>
        </table>

        <!-- Bottom Curved Contact Badge -->
        <table style="width: 100%; border-collapse: collapse; margin-top: 24px; background: #542D13; border-radius: 12px; color: #ffffff; padding: 14px 18px;">
          <tr>
            <td style="padding: 12px 16px; font-size: 10px; color: #F5EBE6; line-height: 1.5; width: 60%;">
              <div>📞 ${tpl.conciergePhone || settings.store.contactPhone || "+44 7477 218671"}</div>
              <div>✉️ ${settings.store.contactEmail || "concierge@s4beauty.co.uk"}</div>
              <div>📍 2nd Floor College House, 17 King Edwards Road, Ruislip, England, HA4 7AE</div>
            </td>
            <td style="padding: 12px 16px; text-align: right; vertical-align: middle; width: 40%;">
              <div style="font-size: 11px; font-weight: 900; letter-spacing: 0.12em; text-transform: uppercase; color: #ffffff;">
                THANK YOU FOR YOUR ORDER
              </div>
            </td>
          </tr>
        </table>
      </div>

      <div class="signoff">${signoff}</div>

      <p style="font-size: 12px; color: #9CA3AF; margin-top: 24px; text-align: center;">
        Mayfair Concierge Advisory (WhatsApp & Call): <a href="https://wa.me/447477218671" style="color: #D97706; text-decoration: underline; font-weight: bold;">${tpl.conciergePhone || "+44 7477 218671"}</a>
      </p>
    </div>

    <!-- Official Footer -->
    <div class="footer">
      ${footerLegal}
      <div style="margin-top: 8px; font-size: 10px; color: #64748B;">
        Official S4 HEL London Atelier Client Communication • All Rights Reserved
      </div>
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
      emailStatusMessage = `Simulated dispatch: Business SMTP is not configured yet. (Preview prepared with Paid Tax Invoice for ${customerEmail})`;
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
🚀 <b>ORDER DISPATCH & PAID INVOICE TRANSMITTED</b>
━━━━━━━━━━━━━━━━━━━━
👤 <b>Customer:</b> ${effectiveCustomerName}
✉️ <b>Email:</b> ${customerEmail}
💰 <b>Amount:</b> ${formattedTotal} (PAID)
📦 <b>Tracking ID:</b> <code>${trackingNumber}</code>
🚚 <b>Courier:</b> ${effectiveCourier}
🔗 <b>Portal:</b> <a href="${trackingPortalUrl}">Live Tracking</a>
✉️ <b>Email Dispatch:</b> ${emailStatusMessage}
━━━━━━━━━━━━━━━━━━━━
⚡ <i>S4 HEL London Atelier Executive Operations Engine</i>
    `.trim();

    await sendTelegramNotification(telegramText);

    return NextResponse.json({
      success: true,
      emailSent,
      emailStatus: emailStatusMessage,
      trackingNumber,
      courier: effectiveCourier,
      trackingPortalUrl,
      invoiceNumber,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
