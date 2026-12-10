/**
 * PLACEHOLDER CATALOG — Phase 3 only.
 *
 * Every product below is illustrative. Names, prices, contents and copy are
 * placeholders for layout work. No ingredient, certification, safety claim or
 * regulatory approval is stated as fact. Phase 7 replaces this file with data
 * from the database and approved product content.
 */

export type ProductKind = "starter-kit" | "refill" | "bundle";

export type Variant = {
  id: string;
  label: string;
  priceMinor: number;
  note?: string;
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  kind: ProductKind;
  category: "Starter kits" | "Refills" | "Bundles";
  image: string;
  badge?: string;
  summary: string;
  contents: string[];
  variants: Variant[];
  currency: "GBP";
  /** Always true in Phase 3: content is not approved product data. */
  placeholder: true;
};

export const PLACEHOLDER_NOTICE =
  "Illustrative listing. Names, prices, contents and instructions are placeholders and are pending product and regulatory approval.";

export const SAFETY_NOTICE =
  "Safety information is pending regulatory approval. Always use the preparation steps printed on the product label, and keep products out of reach of children.";

export const INGREDIENTS_NOTICE =
  "The ingredient list is not published in this build. It will appear only after the formulation and label are approved.";

export const products: Product[] = [
  {
    slug: "refillable-glass-starter-kit",
    name: "Refillable Glass Starter Kit",
    tagline: "One bottle. A year of cleaning.",
    kind: "starter-kit",
    category: "Starter kits",
    image: "/images/starter-kit.jpg",
    badge: "Start here",
    summary:
      "A refillable glass spray bottle with a marked fill line and a set of dissolvable pods. Fill, drop, wait — then clean.",
    contents: [
      "One refillable glass spray bottle with trigger",
      "Three dissolvable cleaning pods",
      "One printed preparation card with a QR code",
    ],
    variants: [
      { id: "kit-1", label: "Single bottle kit", priceMinor: 2800 },
      {
        id: "kit-2",
        label: "Two bottle kit",
        priceMinor: 4900,
        note: "For kitchen and bathroom",
      },
    ],
    currency: "GBP",
    placeholder: true,
  },
  {
    slug: "multi-surface-refill-pods",
    name: "Multi-Surface Refill Pods",
    tagline: "For sealed hard surfaces.",
    kind: "refill",
    category: "Refills",
    image: "/images/pods.jpg",
    summary:
      "Dissolvable pods that turn a bottle of water into a ready-to-use multi-surface spray. Packaging content is a placeholder.",
    contents: ["Twelve dissolvable pods", "One refill pouch"],
    variants: [
      { id: "ms-12", label: "12 pods", priceMinor: 900 },
      { id: "ms-24", label: "24 pods", priceMinor: 1600, note: "Best value" },
    ],
    currency: "GBP",
    placeholder: true,
  },
  {
    slug: "bathroom-refill-pods",
    name: "Bathroom Refill Pods",
    tagline: "For tiles, glass and enamel.",
    kind: "refill",
    category: "Refills",
    image: "/images/bottle-detail.jpg",
    summary:
      "A refill pod for the bathroom bottle. Preparation steps follow the approved label instructions and the QR page.",
    contents: ["Twelve dissolvable pods", "One refill pouch"],
    variants: [
      { id: "ba-12", label: "12 pods", priceMinor: 900 },
      { id: "ba-24", label: "24 pods", priceMinor: 1600 },
    ],
    currency: "GBP",
    placeholder: true,
  },
  {
    slug: "kitchen-degreaser-refill-pods",
    name: "Kitchen Refill Pods",
    tagline: "For the hob, splashback and bin area.",
    kind: "refill",
    category: "Refills",
    image: "/images/hero-bottle.jpg",
    summary:
      "A stronger pod for kitchen surfaces. Always check the label and the QR page before first use.",
    contents: ["Twelve dissolvable pods", "One refill pouch"],
    variants: [
      { id: "ki-12", label: "12 pods", priceMinor: 1000 },
      { id: "ki-24", label: "24 pods", priceMinor: 1800 },
    ],
    currency: "GBP",
    placeholder: true,
  },
  {
    slug: "complete-home-bundle",
    name: "Complete Home Bundle",
    tagline: "Three bottles. Every room covered.",
    kind: "bundle",
    category: "Bundles",
    image: "/images/starter-kit.jpg",
    summary:
      "Three glass bottles with a season of refill pods, packed as one set. Bundle contents are a placeholder for layout.",
    contents: [
      "Three refillable glass spray bottles",
      "Nine dissolvable pods",
      "Printed preparation cards with QR codes",
    ],
    variants: [
      { id: "bundle-1", label: "One bundle", priceMinor: 7600 },
      {
        id: "bundle-2",
        label: "Bundle plus refill subscription",
        priceMinor: 7200,
        note: "Recurring plan details arrive with the subscription build",
      },
    ],
    currency: "GBP",
    placeholder: true,
  },
  {
    slug: "starter-kit-two-pack",
    name: "Starter Kit Two-Pack",
    tagline: "One for you, one for a neighbour.",
    kind: "starter-kit",
    category: "Starter kits",
    image: "/images/bottle-detail.jpg",
    summary:
      "Two starter kits in one box. A placeholder listing used to test the two-item layout.",
    contents: [
      "Two refillable glass spray bottles",
      "Six dissolvable cleaning pods",
      "Two printed preparation cards with QR codes",
    ],
    variants: [{ id: "two-1", label: "Two kits", priceMinor: 5200 }],
    currency: "GBP",
    placeholder: true,
  },
];

export const categories = [
  "All products",
  "Starter kits",
  "Refills",
  "Bundles",
] as const;

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function priceFrom(product: Product) {
  return Math.min(...product.variants.map((variant) => variant.priceMinor));
}

/** Preparation steps are placeholders until the approved instructions exist. */
export const preparationSteps = [
  {
    step: 1,
    title: "Fill with water",
    body: "Fill the glass bottle with water to the marked line on the label.",
  },
  {
    step: 2,
    title: "Add the pod",
    body: "Drop in one pod from the refill pack. Do not use more than one pod per fill.",
  },
  {
    step: 3,
    title: "Let it dissolve",
    body: "Wait the time shown on the label and on the QR page, then replace the trigger.",
  },
];
