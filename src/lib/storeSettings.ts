import { supabaseAdmin } from "@/lib/supabase";

export interface PricingTierConfig {
  id: string;
  quantity: number;
  name: string;
  badge?: string;
  priceGBP: number;
  priceUSD: number;
  priceEUR: number;
  originalPriceGBP: number;
  savingsGBP: number;
  description: string;
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
  perks?: string[];
}

export interface MasterProductConfig {
  id: string;
  name: string;
  subtitle: string;
  volume: string;
  sku: string;
  barcode: string;
  origin: string;
  dossierNumber: string;
  ingredientsSummary: string;
  ingredientsInci: string;
  usageInstructions: string;
  clinicalStats: {
    density: string;
    length: string;
    breakage: string;
    anchorage: string;
    satisfaction: string;
    duration: string;
  };
}

export interface CourierRuleConfig {
  id: string;
  carrier: string;
  serviceName: string;
  priceGBP: number;
  estimatedDelivery: string;
  cutoffTime: string;
  trackingUrlPattern: string;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface BatchInventoryConfig {
  batchNumber: string;
  facility: string;
  certificateNumber: string;
  mfgDate: string;
  expiryDate: string;
  pao: string;
  initialStock: number;
  currentStock?: number;
  lowStockThreshold: number;
  inStock: boolean;
  urgencyBannerActive: boolean;
  urgencyBannerText: string;
  nextBatchRelease: string;
}

export interface VoucherConfig {
  code: string;
  discountPercent: number;
  description: string;
  active: boolean;
}

export interface EmailTemplateConfig {
  subject: string;
  headline: string;
  subtitle: string;
  badgeText: string;
  greetingTemplate: string;
  bodyText: string;
  trackingButtonText: string;
  signoff: string;
  conciergePhone: string;
  footerLegal: string;
}

export interface StoreSettings {
  store: {
    name: string;
    country: string;
    currency: string;
    contactEmail: string;
    contactPhone: string;
    supportHours: string;
    atelierAddress: string;
  };
  product: MasterProductConfig;
  pricing: {
    single: PricingTierConfig;
    duo: PricingTierConfig;
    trio: PricingTierConfig;
    tiers: PricingTierConfig[];
  };
  shipping: {
    freeShippingThreshold: number;
    freeShippingThresholdIntl: number;
    royalMailPrice: number;
    dpdPrice: number;
    dhlPrice: number;
    defaultCourier: string;
    estimatedDaysUK: string;
    estimatedDaysIntl: string;
    couriers: CourierRuleConfig[];
  };
  inventory: BatchInventoryConfig;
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
  emailTemplate: EmailTemplateConfig;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store: {
    name: "S4 HEL BEAUTY SERUMS LTD",
    country: "United Kingdom",
    currency: "GBP",
    contactEmail: "concierge@s4beauty.co.uk",
    contactPhone: "+44 7477 218671",
    supportHours: "Mon-Sat: 09:00 - 19:00 GMT",
    atelierAddress: "2nd Floor College House, 17 King Edwards Road, Ruislip, England, HA4 7AE",
  },
  product: {
    id: "s4-hel-3ml",
    name: "S4 HEL Swiss Cellular Eyelash Serum",
    subtitle: "Natural Cellular Approach For Longer, Thicker & Denser Eyelashes",
    volume: "3.0 ml / 0.10 fl. oz.",
    sku: "S4-HEL-003ML-UK",
    barcode: "5060987654321",
    origin: "Formulated in Zurich, Switzerland • Packaged & Tested in London, UK",
    dossierNumber: "UK CPNP #UK-CPNP-948210 • ISO 22716 GMP",
    ingredientsSummary: "Myristoyl Pentapeptide-17, Pure D-Biotin, Panax Ginseng Extract, Low-Molecular Hyaluronate (5kDa), Hydrolyzed Keratin, D-Alpha Tocopherol.",
    ingredientsInci: "Aqua/Water/Eau, Myristoyl Pentapeptide-17, Glycerin, Panax Ginseng Root Extract, Biotinoyl Tripeptide-1, Sodium Hyaluronate, Panthenol (Provitamin B5), Hydrolyzed Keratin, Camellia Sinensis (Green Tea) Leaf Extract, Tocopheryl Acetate, Phenoxyethanol, Ethylhexylglycerin.",
    usageInstructions: "Apply nightly onto clean, dry skin along the upper eyelash baseline using the micro-bristle applicator tip. One dip suffices for both eyes. Allow 90 seconds to absorb before applying nightly serums or creams.",
    clinicalStats: {
      density: "+82%",
      length: "+64%",
      breakage: "-88%",
      anchorage: "+76%",
      satisfaction: "98.4%",
      duration: "28 Days",
    },
  },
  pricing: {
    single: {
      id: "single",
      quantity: 1,
      name: "Single Reserve (3ml)",
      badge: "STARTER RITUAL",
      priceGBP: 39.0,
      priceUSD: 48.0,
      priceEUR: 45.0,
      originalPriceGBP: 55.0,
      savingsGBP: 16.0,
      description: "Complete 60–75 day introductory eyelash transformation with daily micro-dose precision.",
      isFeatured: false,
      isActive: true,
      sortOrder: 1,
      perks: [
        "1x Full Size 3ml Obsidian Bottle (60-75 Days)",
        "Micro-bristle surgical applicator wand",
        "Complimentary Royal Mail Tracked 24",
        "Certificate of Swiss Laboratory Formulation",
      ],
    },
    duo: {
      id: "duo",
      quantity: 2,
      name: "Duo Radiance Ritual (2x 3ml)",
      badge: "MOST POPULAR • SAVE £40",
      priceGBP: 70.0,
      priceUSD: 88.0,
      priceEUR: 82.0,
      originalPriceGBP: 110.0,
      savingsGBP: 40.0,
      description: "Extended 5-month dual regimen to attain maximum lash thickness and follicle anchorage.",
      isFeatured: true,
      isActive: true,
      sortOrder: 2,
      perks: [
        "2x Full Size 3ml Obsidian Bottles (5 Months Continuous Supply)",
        "Dual micro-bristle precision wands",
        "Free Priority Next-Day Tracked Delivery",
        "Complimentary Velvet Atelier Travel Pouch",
        "Priority Concierge Application Advisory",
      ],
    },
    trio: {
      id: "trio",
      quantity: 3,
      name: "Master Atelier Trio (3x 3ml)",
      badge: "BEST VALUE • SAVE £71",
      priceGBP: 94.0,
      priceUSD: 120.0,
      priceEUR: 112.0,
      originalPriceGBP: 165.0,
      savingsGBP: 71.0,
      description: "Complete 9-month continuous regenerative cycle with complimentary VIP courier dispatch.",
      isFeatured: false,
      isActive: true,
      sortOrder: 3,
      perks: [
        "3x Full Size 3ml Obsidian Bottles (9 Months Complete Regenerative Cycle)",
        "Complimentary VIP Next-Day Courier Delivery",
        "Luxury Mayfair Velvet Presentation Pouch",
        "Dedicated VIP Concierge Support Desk",
        "Best Cost-Per-Treatment Privilege (£31.33 / bottle)",
      ],
    },
    tiers: [
      {
        id: "single",
        quantity: 1,
        name: "Single Reserve (3ml)",
        badge: "STARTER RITUAL",
        priceGBP: 39.0,
        priceUSD: 48.0,
        priceEUR: 45.0,
        originalPriceGBP: 55.0,
        savingsGBP: 16.0,
        description: "Complete 60–75 day introductory eyelash transformation with daily micro-dose precision.",
        isFeatured: false,
        isActive: true,
        sortOrder: 1,
        perks: [
          "1x Full Size 3ml Obsidian Bottle (60-75 Days)",
          "Micro-bristle surgical applicator wand",
          "Complimentary Royal Mail Tracked 24",
          "Certificate of Swiss Laboratory Formulation",
        ],
      },
      {
        id: "duo",
        quantity: 2,
        name: "Duo Radiance Ritual (2x 3ml)",
        badge: "MOST POPULAR • SAVE £40",
        priceGBP: 70.0,
        priceUSD: 88.0,
        priceEUR: 82.0,
        originalPriceGBP: 110.0,
        savingsGBP: 40.0,
        description: "Extended 5-month dual regimen to attain maximum lash thickness and follicle anchorage.",
        isFeatured: true,
        isActive: true,
        sortOrder: 2,
        perks: [
          "2x Full Size 3ml Obsidian Bottles (5 Months Continuous Supply)",
          "Dual micro-bristle precision wands",
          "Free Priority Next-Day Tracked Delivery",
          "Complimentary Velvet Atelier Travel Pouch",
          "Priority Concierge Application Advisory",
        ],
      },
      {
        id: "trio",
        quantity: 3,
        name: "Master Atelier Trio (3x 3ml)",
        badge: "BEST VALUE • SAVE £71",
        priceGBP: 94.0,
        priceUSD: 120.0,
        priceEUR: 112.0,
        originalPriceGBP: 165.0,
        savingsGBP: 71.0,
        description: "Complete 9-month continuous regenerative cycle with complimentary VIP courier dispatch.",
        isFeatured: false,
        isActive: true,
        sortOrder: 3,
        perks: [
          "3x Full Size 3ml Obsidian Bottles (9 Months Complete Regenerative Cycle)",
          "Complimentary VIP Next-Day Courier Delivery",
          "Luxury Mayfair Velvet Presentation Pouch",
          "Dedicated VIP Concierge Support Desk",
          "Best Cost-Per-Treatment Privilege (£31.33 / bottle)",
        ],
      },
    ],
  },
  shipping: {
    freeShippingThreshold: 0.0,
    freeShippingThresholdIntl: 100.0,
    royalMailPrice: 0.0,
    dpdPrice: 4.5,
    dhlPrice: 9.0,
    defaultCourier: "Royal Mail Tracked 24",
    estimatedDaysUK: "Next Business Day",
    estimatedDaysIntl: "2-4 Business Days",
    couriers: [
      {
        id: "ship-royal-mail-24",
        carrier: "Royal Mail",
        serviceName: "Royal Mail Tracked 24 (Next Business Day)",
        priceGBP: 0.0,
        estimatedDelivery: "Next Business Day",
        cutoffTime: "16:00 GMT",
        trackingUrlPattern: "https://www.royalmail.com/track-your-item#/tracking-results/{tracking}",
        isDefault: true,
        isActive: true,
        sortOrder: 1,
      },
      {
        id: "ship-dpd-express",
        carrier: "DPD",
        serviceName: "DPD Carbon-Neutral Next Day Priority (Pre-12:00)",
        priceGBP: 4.5,
        estimatedDelivery: "1 Business Day (Guaranteed 1-Hour Window)",
        cutoffTime: "15:00 GMT",
        trackingUrlPattern: "https://track.dpd.co.uk/search?reference={tracking}",
        isDefault: false,
        isActive: true,
        sortOrder: 2,
      },
      {
        id: "ship-dhl-secure",
        carrier: "DHL Express",
        serviceName: "DHL Worldwide Priority Express",
        priceGBP: 9.0,
        estimatedDelivery: "2-4 Business Days Worldwide (Signature Handover)",
        cutoffTime: "14:00 GMT",
        trackingUrlPattern: "https://www.dhl.com/en/express/tracking.html?AWB={tracking}",
        isDefault: false,
        isActive: true,
        sortOrder: 3,
      },
    ],
  },
  inventory: {
    batchNumber: "BATCH #04-CH (UK Dispatch)",
    facility: "Zurich Cellular Science Lab #04, Switzerland",
    certificateNumber: "CH-LAB-2025-9982",
    mfgDate: "2026-10-15",
    expiryDate: "2028-10-15",
    pao: "6M (180 Days)",
    initialStock: 120,
    currentStock: 116,
    lowStockThreshold: 15,
    inStock: true,
    urgencyBannerActive: true,
    urgencyBannerText: "Priority Vault Allocation: Only {remaining_stock} bottles remaining from Swiss Harvest {batch_number}",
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
  emailTemplate: {
    subject: "Your S4 HEL Beauty Serums Order Has Been Dispatched • Consignment #{tracking_number}",
    headline: "S4 HEL BEAUTY SERUMS LTD",
    subtitle: "RUISLIP • ENGLAND • HA4 7AE • REG #17066118",
    badgeText: "Royal Mail Priority Dispatch",
    greetingTemplate: "Dear {customer_name},",
    bodyText: "We are pleased to inform you that your bespoke S4 HEL Eyelash Growth Serum formulation has been meticulously inspected, hand-packed in our luxury obsidian presentation box, and handed over to {courier} for priority dispatch.\n\nYour order {order_id} is on its way to your destination: {delivery_address}.",
    trackingButtonText: "Track Consignment Live",
    signoff: "Warmest regards,\nSahel Salem & Concierge Team\nS4 HEL BEAUTY SERUMS LTD",
    conciergePhone: "+44 7477 218671",
    footerLegal: "© 2026 S4 HEL BEAUTY SERUMS LTD (Company No. 17066118, England & Wales).\nRegistered Office: 2nd Floor College House, 17 King Edwards Road, Ruislip, England, HA4 7AE.\nDirector: Sahel Salem. Regulated UK Cosmetics Safety Dossier #UK-CPNP-948210.",
  },
};

export async function getStoreSettings(): Promise<StoreSettings> {
  const result: StoreSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

  try {
    // 1. Fetch persistent store_settings from Supabase
    const { data: dbConfig } = await supabaseAdmin
      .from("store_settings")
      .select("data")
      .eq("id", "main_config")
      .single();

    if (dbConfig?.data) {
      const saved = dbConfig.data as Partial<StoreSettings>;
      if (saved.store) Object.assign(result.store, saved.store);
      if (saved.product) Object.assign(result.product, saved.product);
      if (saved.shipping) Object.assign(result.shipping, saved.shipping);
      if (saved.inventory) Object.assign(result.inventory, saved.inventory);
      if (saved.smtp) Object.assign(result.smtp, saved.smtp);
      if (saved.emailTemplate) Object.assign(result.emailTemplate, saved.emailTemplate);
      if (saved.pricing) {
        if (saved.pricing.single) result.pricing.single = saved.pricing.single;
        if (saved.pricing.duo) result.pricing.duo = saved.pricing.duo;
        if (saved.pricing.trio) result.pricing.trio = saved.pricing.trio;
        if (Array.isArray(saved.pricing.tiers) && saved.pricing.tiers.length > 0) {
          result.pricing.tiers = saved.pricing.tiers;
        }
      }
    }

    // 2. Fetch live product from Supabase table
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq("id", "s4-hel-3ml")
      .single();

    if (product) {
      result.product.name = product.name || result.product.name;
      result.product.subtitle = product.subtitle || result.product.subtitle;
      result.product.volume = product.volume || result.product.volume;
      result.product.sku = product.sku || result.product.sku;
      result.product.ingredientsSummary = product.ingredients_summary || result.product.ingredientsSummary;
      result.product.ingredientsInci = product.ingredients_inci || result.product.ingredientsInci;
      result.product.origin = product.origin || result.product.origin;
      if (product.clinical_stats) {
        result.product.clinicalStats = {
          density: product.clinical_stats.lash_density || "+82%",
          length: product.clinical_stats.length_boost || "+64%",
          breakage: product.clinical_stats.breakage_reduction || "-88%",
          anchorage: product.clinical_stats.follicle_anchorage || "+76%",
          satisfaction: product.clinical_stats.patient_satisfaction || "98.4%",
          duration: product.clinical_stats.clinical_trial_duration || "28 Days",
        };
      }
      result.inventory.batchNumber = product.batch_number || result.inventory.batchNumber;
      result.inventory.initialStock = Number(product.initial_stock) || result.inventory.initialStock;
      result.inventory.currentStock = Number(product.current_stock) || result.inventory.currentStock;
      result.inventory.inStock = product.in_stock ?? true;
    }

    // 3. Fetch live pricing tiers from Supabase table
    const { data: tiers } = await supabaseAdmin
      .from("pricing_tiers")
      .select("*")
      .eq("product_id", "s4-hel-3ml")
      .order("sort_order", { ascending: true });

    if (tiers && tiers.length > 0) {
      const mappedTiers: PricingTierConfig[] = tiers.map((t) => ({
        id: t.id,
        quantity: Number(t.quantity),
        name: t.name,
        badge: t.badge || undefined,
        priceGBP: Number(t.price_gbp),
        priceUSD: Number(t.price_usd || 0),
        priceEUR: Number(t.price_eur || 0),
        originalPriceGBP: Number(t.original_price_gbp || t.price_gbp),
        savingsGBP: Number(t.savings_gbp || 0),
        description: t.description || "",
        isFeatured: Boolean(t.is_featured),
        isActive: Boolean(t.is_active),
        sortOrder: Number(t.sort_order || 1),
        perks:
          t.id === "single"
            ? result.pricing.single.perks
            : t.id === "duo"
            ? result.pricing.duo.perks
            : t.id === "trio"
            ? result.pricing.trio.perks
            : [
                `${t.quantity}x Full Size 3ml Obsidian Bottles`,
                "Micro-bristle surgical applicator wands",
                "Complimentary Priority Tracked Delivery",
                "Swiss Laboratory Batch Certificate Included",
              ],
      }));

      result.pricing.tiers = mappedTiers;

      const single = mappedTiers.find((t) => t.id === "single" || t.quantity === 1);
      const duo = mappedTiers.find((t) => t.id === "duo" || t.quantity === 2);
      const trio = mappedTiers.find((t) => t.id === "trio" || t.quantity === 3);

      if (single) result.pricing.single = single;
      if (duo) result.pricing.duo = duo;
      if (trio) result.pricing.trio = trio;
    }

    // 4. Fetch latest inventory batch from Supabase table
    const { data: batch } = await supabaseAdmin
      .from("inventory_batches")
      .select("*")
      .eq("product_id", "s4-hel-3ml")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (batch) {
      result.inventory.batchNumber = batch.batch_code || result.inventory.batchNumber;
      result.inventory.facility = batch.facility || result.inventory.facility;
      result.inventory.mfgDate = batch.mfg_date || result.inventory.mfgDate;
      result.inventory.expiryDate = batch.expiry_date || result.inventory.expiryDate;
      result.inventory.initialStock = Number(batch.initial_quantity) || result.inventory.initialStock;
      result.inventory.currentStock = Number(batch.available_quantity) || result.inventory.currentStock;
    }

    // 5. Fetch live vouchers from Supabase table
    const { data: vouchers } = await supabaseAdmin
      .from("vouchers")
      .select("*")
      .order("created_at", { ascending: false });

    if (vouchers && vouchers.length > 0) {
      result.vouchers = vouchers.map((v) => ({
        code: v.code,
        discountPercent: Number(v.discount_percent || 0),
        description: v.description || "",
        active: Boolean(v.is_active),
      }));
    }

    // 6. Fetch live shipping rules from Supabase table
    const { data: shippingRules } = await supabaseAdmin
      .from("shipping_rules")
      .select("*")
      .order("sort_order", { ascending: true });

    if (shippingRules && shippingRules.length > 0) {
      result.shipping.couriers = shippingRules.map((s) => ({
        id: s.id,
        carrier: s.carrier,
        serviceName: s.service_name,
        priceGBP: Number(s.price_gbp),
        estimatedDelivery: s.estimated_delivery || "Next Business Day",
        cutoffTime: s.carrier === "Royal Mail" ? "16:00 GMT" : s.carrier === "DPD" ? "15:00 GMT" : "14:00 GMT",
        trackingUrlPattern:
          s.carrier === "Royal Mail"
            ? "https://www.royalmail.com/track-your-item#/tracking-results/{tracking}"
            : s.carrier === "DPD"
            ? "https://track.dpd.co.uk/search?reference={tracking}"
            : "https://www.dhl.com/en/express/tracking.html?AWB={tracking}",
        isDefault: Boolean(s.is_default),
        isActive: Boolean(s.is_active),
        sortOrder: Number(s.sort_order || 1),
      }));

      const rm = shippingRules.find((s) => s.carrier === "Royal Mail");
      const dpd = shippingRules.find((s) => s.carrier === "DPD");
      const dhl = shippingRules.find((s) => s.carrier === "DHL Express");
      if (rm) result.shipping.royalMailPrice = Number(rm.price_gbp);
      if (dpd) result.shipping.dpdPrice = Number(dpd.price_gbp);
      if (dhl) result.shipping.dhlPrice = Number(dhl.price_gbp);
    }

    return result;
  } catch (err) {
    console.warn("[StoreSettings] Using fallback config due to:", err);
    return result;
  }
}

export async function saveStoreSettings(newSettings: Partial<StoreSettings>): Promise<StoreSettings> {
  try {
    // 1. Fetch current full settings
    const current = await getStoreSettings();
    const merged: StoreSettings = {
      ...current,
      ...newSettings,
      store: { ...current.store, ...(newSettings.store || {}) },
      product: { ...current.product, ...(newSettings.product || {}) },
      pricing: { ...current.pricing, ...(newSettings.pricing || {}) },
      shipping: { ...current.shipping, ...(newSettings.shipping || {}) },
      inventory: { ...current.inventory, ...(newSettings.inventory || {}) },
      smtp: { ...current.smtp, ...(newSettings.smtp || {}) },
      emailTemplate: { ...current.emailTemplate, ...(newSettings.emailTemplate || {}) },
      vouchers: newSettings.vouchers || current.vouchers,
    };

    // 2. Persist to Supabase store_settings table (main_config)
    await supabaseAdmin.from("store_settings").upsert({
      id: "main_config",
      data: merged,
      updated_at: new Date().toISOString(),
    });

    // 3. Sync pricing tiers to Supabase pricing_tiers table
    if (newSettings.pricing) {
      const tiersToSave = newSettings.pricing.tiers || [
        newSettings.pricing.single,
        newSettings.pricing.duo,
        newSettings.pricing.trio,
      ].filter(Boolean);

      for (let i = 0; i < tiersToSave.length; i++) {
        const t = tiersToSave[i];
        if (!t) continue;
        await supabaseAdmin.from("pricing_tiers").upsert(
          {
            id: t.id || `tier-${i + 1}`,
            product_id: "s4-hel-3ml",
            name: t.name,
            quantity: t.quantity,
            price_gbp: t.priceGBP,
            original_price_gbp: t.originalPriceGBP,
            savings_gbp: t.savingsGBP,
            price_usd: t.priceUSD,
            price_eur: t.priceEUR,
            badge: t.badge || null,
            description: t.description,
            is_featured: Boolean(t.isFeatured),
            is_active: t.isActive !== false,
            sort_order: t.sortOrder || i + 1,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );
      }

      // Also update base price in products table if single tier exists
      const baseTier = tiersToSave.find((t) => t.id === "single" || t.quantity === 1) || tiersToSave[0];
      if (baseTier) {
        await supabaseAdmin
          .from("products")
          .update({
            base_price_gbp: baseTier.priceGBP,
            original_price_gbp: baseTier.originalPriceGBP,
            updated_at: new Date().toISOString(),
          })
          .eq("id", "s4-hel-3ml");
      }
    }

    // 4. Sync product details to Supabase products table
    if (newSettings.product) {
      const p = newSettings.product;
      await supabaseAdmin
        .from("products")
        .update({
          name: p.name,
          subtitle: p.subtitle,
          volume: p.volume,
          sku: p.sku,
          ingredients_summary: p.ingredientsSummary,
          ingredients_inci: p.ingredientsInci,
          origin: p.origin,
          clinical_stats: {
            lash_density: p.clinicalStats.density,
            length_boost: p.clinicalStats.length,
            breakage_reduction: p.clinicalStats.breakage,
            follicle_anchorage: p.clinicalStats.anchorage,
            patient_satisfaction: p.clinicalStats.satisfaction,
            clinical_trial_duration: p.clinicalStats.duration,
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", "s4-hel-3ml");
    }

    // 5. Sync inventory to Supabase products & inventory_batches tables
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
          facility: inv.facility,
          mfg_date: inv.mfgDate,
          expiry_date: inv.expiryDate,
          updated_at: new Date().toISOString(),
        })
        .eq("product_id", "s4-hel-3ml");
    }

    // 6. Sync shipping to Supabase shipping_rules table
    if (newSettings.shipping) {
      const ship = newSettings.shipping;
      if (ship.couriers && Array.isArray(ship.couriers)) {
        for (const c of ship.couriers) {
          await supabaseAdmin.from("shipping_rules").upsert(
            {
              id: c.id,
              carrier: c.carrier,
              service_name: c.serviceName,
              price_gbp: c.priceGBP,
              estimated_delivery: c.estimatedDelivery,
              is_default: c.isDefault,
              is_active: c.isActive,
              sort_order: c.sortOrder,
            },
            { onConflict: "id" }
          );
        }
      } else {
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
    }

    // 7. Sync vouchers to Supabase vouchers table
    if (newSettings.vouchers) {
      for (const v of newSettings.vouchers) {
        await supabaseAdmin.from("vouchers").upsert(
          {
            id: `v-${v.code.toLowerCase()}`,
            code: v.code.toUpperCase(),
            discount_percent: v.discountPercent,
            description: v.description,
            is_active: v.active,
          },
          { onConflict: "code" }
        );
      }
    }

    return merged;
  } catch (err) {
    console.error("[StoreSettings] Error saving settings:", err);
    return getStoreSettings();
  }
}
