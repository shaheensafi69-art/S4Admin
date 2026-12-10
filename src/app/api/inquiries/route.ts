import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  try {
    const { data: inquiries, error } = await supabaseAdmin
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Admin Inquiries API Error]:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      inquiries: inquiries || [],
      count: (inquiries || []).length,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error fetching inquiries";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
