/**
 * CENTRAL PRODUCT CATALOG — the single source of truth.
 * The server prices every order from `pricePaise` here; the browser never sets a price.
 * Details the merchant has not supplied are deliberately left out rather than invented.
 */
export type Product = {
  slug: string;
  name: string;
  shortName: string;
  type: string;
  /** Only supplied sizes. Leave undefined when the merchant has not confirmed one. */
  size?: string;
  /** Integer paise. ₹1,499 = 149900 */
  pricePaise: number;
  image: string;
  imageWidth: number;
  imageHeight: number;
  /** Pack height inside a product card, as % of the image area, so all four read at balanced visual weight. */
  cardHeight: number;
  /** Colour used for the soft glow behind the pack. */
  accent: string;
  /** Short editable description. Contains no ingredient or clinical claims. */
  description: string;
  /** Verified-by-merchant details only. Empty until supplied. */
  details: { title: string; body: string }[];
  inStock: boolean;
  maxPerOrder: number;
  /** Optional lifestyle photos for the themed product page (put files in /public/theme). */
  bannerImage?: string;
  lifestyleImage?: string;
  /** Optional merchant-supplied copy for the themed page. Claims must be substantiated before launch. */
  tagline?: string;
  benefits?: string[];
  usage?: string;
  suitability?: string[];
};

export const products: Product[] = [
  {
    slug: "moon-glow-cream",
    name: "KaiSHEVA Moon Glow Cream",
    shortName: "Moon Glow Cream",
    type: "Night cream",
    size: "40 g",
    pricePaise: 149900,
    image: "/products/moon-glow-cream.png",
    imageWidth: 706,
    imageHeight: 619,
    cardHeight: 52,
    accent: "#c9b27a",
    description:
      "A night cream for the quiet end of your day. Part of the KaiSHEVA ritual, where Ayurveda meets science.",
    details: [],
    inStock: true,
    maxPerOrder: 10,
    bannerImage: "/theme/moon-glow-banner.jpg",
    lifestyleImage: "/theme/moon-glow-hands.jpg",
    tagline: "A premium night repair cream designed to:",
    benefits: ["Reduce pigmentation", "Fade acne marks", "Improve skin glow", "Smooth fine lines", "Support even skin tone"],
    usage: "Night application on double-cleansed skin.",
    suitability: ["Suitable for all skin types.", "For men and women."],
  },
  {
    slug: "sunscreen",
    name: "KaiSHEVA Sunscreen",
    shortName: "Sunscreen",
    type: "Sunscreen",
    size: "50 g",
    pricePaise: 129900,
    image: "/products/sunscreen.png",
    imageWidth: 295,
    imageHeight: 1077,
    cardHeight: 86,
    accent: "#d8cf93",
    description:
      "Your daytime step. Packaged as Broad Spectrum Sunscreen SPF 50, as printed on the pack.",
    details: [],
    inStock: true,
    maxPerOrder: 10,
  },
  {
    slug: "triphal-powder-face-wash",
    name: "KaiSHEVA Triphal Powder Face Wash",
    shortName: "Triphal Powder Face Wash",
    type: "Face wash",
    // Size intentionally omitted: not supplied by the merchant (pack label reads 50gm — confirm, then add).
    pricePaise: 129900,
    image: "/products/triphala-face-wash.png",
    imageWidth: 331,
    imageHeight: 1038,
    cardHeight: 80,
    accent: "#b9a2c9",
    description:
      "A gentle first step to begin and end your day, inspired by the Ayurvedic tradition of Triphala.",
    details: [],
    inStock: true,
    maxPerOrder: 10,
  },
  {
    slug: "under-eye-roll-on",
    name: "KaiSHEVA Under Eye Roll On",
    shortName: "Under Eye Roll On",
    type: "Under-eye roll-on",
    size: "10 ml",
    pricePaise: 129900,
    image: "/products/under-eye-roll-on.png",
    imageWidth: 280,
    imageHeight: 1099,
    cardHeight: 86,
    accent: "#c98fa8",
    description:
      "A roll-on made for the delicate area around your eyes. Small, precise, and easy to carry.",
    details: [],
    inStock: true,
    maxPerOrder: 10,
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getProducts = () => products;
