// S4 Beauty Master Product & Inventory Service

export interface ProductTier {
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

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  volume: string;
  batchNumber: string;
  initialStock: number;
  sku: string;
  inStock: boolean;
  rating: number;
  reviewCount: number;
  tiers: ProductTier[];
  features: string[];
  ingredientsSummary: string;
  images: {
    hero: string;
    gallery: string[];
  };
}

export const S4_PRODUCT: Product = {
  id: "s4-hel-3ml",
  slug: "s4-hel",
  name: "S4 HEL Eyelash Serum",
  subtitle: "Natural Cellular Approach For Longer, Thicker & Denser Eyelashes",
  volume: "3ml / 0.10 fl. oz.",
  batchNumber: "BATCH #04-CH (UK Dispatch)",
  initialStock: 120, // Base master batch count
  sku: "S4-HEL-003ML-CH",
  inStock: true,
  rating: 4.95,
  reviewCount: 184,
  tiers: [
    {
      quantity: 1,
      name: "Single Reserve (3ml)",
      priceGBP: 39.0,
      priceUSD: 48.0,
      priceEUR: 45.0,
      originalPriceGBP: 39.0,
      savingsGBP: 0,
      description: "Complete 60–75 day introductory eyelash transformation.",
    },
    {
      quantity: 2,
      name: "Duo Radiance Ritual (2x 3ml)",
      badge: "Save 10%",
      priceGBP: 70.0,
      priceUSD: 88.0,
      priceEUR: 82.0,
      originalPriceGBP: 78.0,
      savingsGBP: 8.0,
      description: "Extended 5-month dual regimen or share with a partner.",
    },
    {
      quantity: 3,
      name: "Master Atelier Trio (3x 3ml)",
      badge: "Best Value • Save 20%",
      priceGBP: 94.0,
      priceUSD: 120.0,
      priceEUR: 112.0,
      originalPriceGBP: 117.0,
      savingsGBP: 23.0,
      description: "Full 9-month regenerative cycle with priority UK courier dispatch.",
    },
  ],
  features: [
    "Swiss Myristoyl Pentapeptide-17 cellular gene signal",
    "100% Prostaglandin-Free — Zero iris or eyelid hyper-pigmentation",
    "Tear-neutral pH 7.0 ophthalmologist certified",
    "Safe with eyelash extensions & contact lenses (100% oil-free)",
    "Cold-seal obsidian apothecary UV-blocking glass",
  ],
  ingredientsSummary:
    "Myristoyl Pentapeptide-17, Pure D-Biotin, Panax Ginseng Extract, Low-Molecular Hyaluronate (5kDa), Hydrolyzed Keratin, D-Alpha Tocopherol.",
  images: {
    hero: "/frames/frame_0180.webp",
    gallery: [
      "/frames/frame_0180.webp",
      "/frames/frame_0450.webp",
      "/frames/frame_0780.webp",
      "/frames/frame_0850.webp",
    ],
  },
};

export const UK_REGIONS = [
  "England",
  "Scotland",
  "Wales",
  "Northern Ireland",
  "Greater London",
];
