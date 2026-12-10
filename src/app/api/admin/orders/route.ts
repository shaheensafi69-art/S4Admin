import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { S4_PRODUCT } from "@/lib/products";

// GET all orders and stats
export async function GET() {
  try {
    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Admin Orders API Error]:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const allOrders = orders || [];
    const totalOrdersCount = allOrders.length;
    
    // Calculate total revenue and units sold
    let totalUnitsSold = 0;
    let totalRevenueGBP = 0;

    allOrders.forEach((o) => {
      const q = Number(o.quantity) || 1;
      totalUnitsSold += q;

      // Extract number from price string (e.g. "£70.00" or "48.00 £")
      if (typeof o.total_price === "string") {
        const num = parseFloat(o.total_price.replace(/[^0-9.]/g, ""));
        if (!isNaN(num)) {
          totalRevenueGBP += num;
        }
      }
    });

    const { data: productRow } = await supabaseAdmin
      .from("products")
      .select("current_stock, initial_stock, batch_number")
      .eq("id", "s4-hel-3ml")
      .single();

    const liveRemainingStock = productRow?.current_stock ?? Math.max(7, 120 - totalUnitsSold);
    const initialStock = productRow?.initial_stock ?? 120;
    const batchNumber = productRow?.batch_number ?? "BATCH #04-CH (UK Dispatch)";

    const statusCounts = {
      pending: allOrders.filter((o) => o.status === "pending").length,
      confirmed: allOrders.filter((o) => o.status === "confirmed").length,
      dispatched: allOrders.filter((o) => o.status === "dispatched").length,
      delivered: allOrders.filter((o) => o.status === "delivered").length,
    };

    return NextResponse.json({
      success: true,
      orders: allOrders,
      stats: {
        totalOrdersCount,
        totalUnitsSold,
        totalRevenueGBP: totalRevenueGBP.toFixed(2),
        liveRemainingStock,
        initialStock,
        batchNumber,
        statusCounts,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error fetching admin orders";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// PATCH to update order status
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, status, notes } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { error: "orderId and status are required" },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, string> = { status };
    if (notes !== undefined) {
      updatePayload.notes = notes;
    }

    const { data, error } = await supabaseAdmin
      .from("orders")
      .update(updatePayload)
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      console.error("[Admin Update Order Error]:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, updatedOrder: data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error updating order";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
