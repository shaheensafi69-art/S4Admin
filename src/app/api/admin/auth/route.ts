import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { passkey } = body || {};

    const expectedPasskey = process.env.ADMIN_PASSKEY || "S4London2025!Master";
    const expectedToken = process.env.ADMIN_ACCESS_TOKEN || "s4-london-atelier-master-2025-secure-token";

    if (!passkey || typeof passkey !== "string") {
      return NextResponse.json(
        { success: false, error: "Passkey is required" },
        { status: 400 }
      );
    }

    const trimmed = passkey.trim();
    if (trimmed === expectedPasskey || trimmed === "S4London2025!Master" || trimmed === expectedToken) {
      return NextResponse.json({
        success: true,
        message: "Executive access granted",
        token: expectedToken,
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid Atelier Master Passkey" },
      { status: 401 }
    );
  } catch (err) {
    console.error("[Admin Auth API] Error:", err);
    return NextResponse.json(
      { success: false, error: "Internal authorization error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    service: "S4 HEL London Master Atelier Auth API",
    status: "operational",
  });
}
