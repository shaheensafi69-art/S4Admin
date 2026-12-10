import { supabaseAdmin } from "@/lib/supabase";

export interface PricingTierConfig {
  quantity: number;
  name: string;
  badge?: string;
  priceGBP: number;
  priceUSD: number;
  priceEUR: number;
  originalPriceGBP: number;
  savingsGBP: number;
  description: string;
}

export interface VoucherConfig {
  code: string;
  discountPercent: number;
  description: string;
  active: boolean;
}

export interface StoreSettings {
  store: {
    name: string;
    country: string;
    currency: string;
    contactEmail: string;
    contactPhone: string;
    supportHours: string;
  };
  pricing: {
    single: PricingTierConfig;
    duo: PricingTierConfig;
    trio: PricingTierConfig;
  };
  shipping: {
    freeShippingThreshold: number;
    royalMailPrice: number;
    dpdPrice: number;
    dhlPrice: number;
    defaultCourier: string;
    estimatedDaysUK: string;
    estimatedDaysIntl: string;
  };
  inventory: {
    batchNumber: string;
    initialStock: number;
    lowStockThreshold: number;
    inStock: boolean;
    nextBatchRelease: string;
  };
  vouchers: VoucherConfig[];
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    fromName: string;
    fromEmail: string;
    replyTo: string;
  };
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store: {
    name: "S4 HEL London Atelier",
    country: "United Kingdom",
    currency: "GBP",
    contactEmail: "concierge@s4beauty.co.uk",
    contactPhone: "+44 7477 218671",
    supportHours: "Mon-Sat: 09:00 - 19:00 GMT",
  },
  pricing: {
    single: {
      quantity: 1,
      name: "Single Reserve (3ml)",
      priceGBP: 39.0,
      priceUSD: 48.0,
      priceEUR: 45.0,
      originalPriceGBP: 55.0,
      savingsGBP: 16.0,
      description: "Complete 60–75 day introductory eyelash transformation with daily micro-dose precision.",
    },
    duo: {
      quantity: 2,
      name: "Duo Radiance Ritual (2x 3ml)",
      badge: "MOST POPULAR • SAVE £40",
      priceGBP: 70.0,
      priceUSD: 88.0,
      priceEUR: 82.0,
      originalPriceGBP: 110.0,
      savingsGBP: 40.0,
      description: "Extended 5-month dual regimen to attain maximum lash thickness and follicle anchorage.",
    },
    trio: {
      quantity: 3,
      name: "Master Atelier Trio (3x 3ml)",
      badge: "BEST VALUE • SAVE £71",
      priceGBP: 94.0,
      priceUSD: 120.0,
      priceEUR: 112.0,
      originalPriceGBP: 165.0,
      savingsGBP: 71.0,
      description: "Complete 9-month continuous regenerative cycle with complimentary VIP courier dispatch.",
    },
  },
  shipping: {
    freeShippingThreshold: 0.0,
    royalMailPrice: 0.0,
    dpdPrice: 4.5,
    dhlPrice: 9.0,
    defaultCourier: "Royal Mail Tracked 24",
    estimatedDaysUK: "Next Business Day",
    estimatedDaysIntl: "2-4 Business Days",
  },
  inventory: {
    batchNumber: "BATCH #04-CH (UK Dispatch)",
    initialStock: 120,
    lowStockThreshold: 15,
    inStock: true,
    nextBatchRelease: "January 2027",
  },
  vouchers: [
    { code: "VIP10", discountPercent: 10, description: "VIP Client 10% Welcome Concession", active: true },
    { code: "MAISON20", discountPercent: 20, description: "Atelier Launch 20% Privilege", active: true },
    { code: "SAFICLUB", discountPercent: 15, description: "Safi Group Member 15% Benefit", active: true },
    { code: "LONDON", discountPercent: 12, description: "UK London Metro 12% Privilege", active: true },
    { code: "WELCOME5", discountPercent: 0, description: "£5.00 Instant Courtesy Deduction", active: true },
  ],
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 465,
    secure: true,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    fromName: process.env.SMTP_FROM_NAME || "S4 HEL London Atelier",
    fromEmail: process.env.SMTP_FROM_EMAIL || "concierge@s4beauty.co.uk",
    replyTo: "concierge@s4beauty.co.uk",
  },
};

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    // 1. Fetch live product
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq("id", "s4-hel-3ml")
      .single();

    // 2. Fetch live pricing tiers
    const { data: tiers } = await supabaseAdmin
      .from("pricing_tiers")
      .select("*")
      .eq("product_id", "s4-hel-3ml")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    // 3. Fetch latest inventory batch
    const { data: batch } = await supabaseAdmin
      .from("inventory_batches")
      .select("*")
      .eq("product_id", "s4-hel-3ml")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    // 4. Fetch live vouchers
    const { data: vouchers } = await supabaseAdmin
      .from("vouchers")
      .select("*")
      .order("created_at", { ascending: false });

    // 5. Fetch live shipping rules
    const { data: shippingRules } = await supabaseAdmin
      .from("shipping_rules")
      .select("*")
      .order("sort_order", { ascending: true });

    const result = { ...DEFAULT_SETTINGS };

    if (tiers && tiers.length > 0) {
      const singleTier = tiers.find((t) => t.id === "single" || t.quantity === 1);
      const duoTier = tiers.find((t) => t.id === "duo" || t.quantity === 2);
      const trioTier = tiers.find((t) => t.id === "trio" || t.quantity === 3);

      if (singleTier) {
        result.pricing.single = {
          quantity: 1,
          name: singleTier.name,
          badge: singleTier.badge || undefined,
          priceGBP: Number(singleTier.price_gbp),
          priceUSD: Number(singleTier.price_usd || 0),
          priceEUR: Number(singleTier.price_eur || 0),
          originalPriceGBP: Number(singleTier.original_price_gbp || singleTier.price_gbp),
          savingsGBP: Number(singleTier.savings_gbp || 0),
          description: singleTier.description || "",
        };
      }
      if (duoTier) {
        result.pricing.duo = {
          quantity: 2,
          name: duoTier.name,
          badge: duoTier.badge || undefined,
          priceGBP: Number(duoTier.price_gbp),
          priceUSD: Number(duoTier.price_usd || 0),
          priceEUR: Number(duoTier.price_eur || 0),
          originalPriceGBP: Number(duoTier.original_price_gbp || duoTier.price_gbp),
          savingsGBP: Number(duoTier.savings_gbp || 0),
          description: duoTier.description || "",
        };
      }
      if (trioTier) {
        result.pricing.trio = {
          quantity: 3,
          name: trioTier.name,
          badge: trioTier.badge || undefined,
          priceGBP: Number(trioTier.price_gbp),
          priceUSD: Number(trioTier.price_usd || 0),
          priceEUR: Number(trioTier.price_eur || 0),
          originalPriceGBP: Number(trioTier.original_price_gbp || trioTier.price_gbp),
          savingsGBP: Number(trioTier.savings_gbp || 0),
          description: trioTier.description || "",
        };
      }
    }

    if (product) {
      result.inventory.batchNumber = batch?.batch_code || product.batch_number;
      result.inventory.initialStock = product.initial_stock;
      result.inventory.inStock = product.in_stock;
    }

    if (vouchers && vouchers.length > 0) {
      result.vouchers = vouchers.map((v) => ({
        code: v.code,
        discountPercent: Number(v.discount_percent || 0),
        description: v.description || "",
        active: v.is_active,
      }));
    }

    if (shippingRules && shippingRules.length > 0) {
      const rm = shippingRules.find((s) => s.carrier === "Royal Mail");
      const dpd = shippingRules.find((s) => s.carrier === "DPD");
      const dhl = shippingRules.find((s) => s.carrier === "DHL Express");
      if (rm) result.shipping.royalMailPrice = Number(rm.price_gbp);
      if (dpd) result.shipping.dpdPrice = Number(dpd.price_gbp);
      if (dhl) result.shipping.dhlPrice = Number(dhl.price_gbp);
    }

    return result;
  } catch (err) {
    console.warn("[StoreSettings] Using default settings because Supabase read failed:", err);
    return DEFAULT_SETTINGS;
  }
}

export async function saveStoreSettings(newSettings: Partial<StoreSettings>): Promise<StoreSettings> {
  try {
    // 1. Save pricing tiers to Supabase
    if (newSettings.pricing) {
      if (newSettings.pricing.single) {
        const s = newSettings.pricing.single;
        await supabaseAdmin
          .from("pricing_tiers")
          .update({
            name: s.name,
            price_gbp: s.priceGBP,
            original_price_gbp: s.originalPriceGBP,
            savings_gbp: s.savingsGBP,
            price_usd: s.priceUSD,
            price_eur: s.priceEUR,
            badge: s.badge || null,
            description: s.description,
            updated_at: new Date().toISOString(),
          })
          .eq("id", "single");

        // Sync base price on products table
        await supabaseAdmin
          .from("products")
          .update({
            base_price_gbp: s.priceGBP,
            original_price_gbp: s.originalPriceGBP,
            updated_at: new Date().toISOString(),
          })
          .eq("id", "s4-hel-3ml");
      }

      if (newSettings.pricing.duo) {
        const d = newSettings.pricing.duo;
        await supabaseAdmin
          .from("pricing_tiers")
          .update({
            name: d.name,
            price_gbp: d.priceGBP,
            original_price_gbp: d.originalPriceGBP,
            savings_gbp: d.savingsGBP,
            price_usd: d.priceUSD,
            price_eur: d.priceEUR,
            badge: d.badge || null,
            description: d.description,
            updated_at: new Date().toISOString(),
          })
          .eq("id", "duo");
      }

      if (newSettings.pricing.trio) {
        const t = newSettings.pricing.trio;
        await supabaseAdmin
          .from("pricing_tiers")
          .update({
            name: t.name,
            price_gbp: t.priceGBP,
            original_price_gbp: t.originalPriceGBP,
            savings_gbp: t.savingsGBP,
            price_usd: t.priceUSD,
            price_eur: t.priceEUR,
            badge: t.badge || null,
            description: t.description,
            updated_at: new Date().toISOString(),
          })
          .eq("id", "trio");
      }
    }

    // 2. Save inventory to Supabase
    if (newSettings.inventory) {
      const inv = newSettings.inventory;
      await supabaseAdmin
        .from("products")
        .update({
          batch_number: inv.batchNumber,
          initial_stock: inv.initialStock,
          in_stock: inv.inStock,
          updated_at: new Date().toISOString(),
        })
        .eq("id", "s4-hel-3ml");

      await supabaseAdmin
        .from("inventory_batches")
        .update({
          batch_code: inv.batchNumber,
          initial_quantity: inv.initialStock,
          updated_at: new Date().toISOString(),
        })
        .eq("product_id", "s4-hel-3ml");
    }

    // 3. Save shipping to Supabase
    if (newSettings.shipping) {
      const ship = newSettings.shipping;
      if (ship.royalMailPrice !== undefined) {
        await supabaseAdmin
          .from("shipping_rules")
          .update({ price_gbp: ship.royalMailPrice })
          .eq("carrier", "Royal Mail");
      }
      if (ship.dpdPrice !== undefined) {
        await supabaseAdmin
          .from("shipping_rules")
          .update({ price_gbp: ship.dpdPrice })
          .eq("carrier", "DPD");
      }
      if (ship.dhlPrice !== undefined) {
        await supabaseAdmin
          .from("shipping_rules")
          .update({ price_gbp: ship.dhlPrice })
          .eq("carrier", "DHL Express");
      }
    }

    // 4. Save vouchers to Supabase
    if (newSettings.vouchers) {
      for (const v of newSettings.vouchers) {
        await supabaseAdmin
          .from("vouchers")
          .upsert({
            id: `v-${v.code.toLowerCase()}`,
            code: v.code.toUpperCase(),
            discount_percent: v.discountPercent,
            description: v.description,
            is_active: v.active,
          }, { onConflict: "code" });
      }
    }
  } catch (err) {
    console.error("[StoreSettings] Error saving to Supabase:", err);
  }

  // Return fresh settings from Supabase
  return getStoreSettings();
}
