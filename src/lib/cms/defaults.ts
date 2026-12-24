/**
 * Default website content and shared content helpers. These values are used
 * only when the database has no published CMS row yet. Admin edits are stored
 * in the database and take priority.
 */

export type HomeContent = {
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroCardLabel: string;
  heroCardText: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  highlights: string[];
  introEyebrow: string;
  introTitle: string;
  introBody: string;
  aboutTitle: string;
  aboutBody: string;
  missionTitle: string;
  missionBody: string;
  visionTitle: string;
  visionBody: string;
  benefitsTitle: string;
  benefits: { title: string; body: string }[];
  uspsTitle: string;
  usps: { title: string; body: string }[];
  servicesTitle: string;
  servicesBody: string;
  services: { title: string; body: string }[];
  featuredTitle: string;
  featuredBody: string;
  testimonialsTitle: string;
  testimonialsBody: string;
  faqTitle: string;
  faqBody: string;
  ctaTitle: string;
  ctaBody: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  contactTitle: string;
  contactBody: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  mapUrl: string;
};

export type AboutContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  heroImageUrl: string;
  backgroundTitle: string;
  backgroundBody: string;
  storyTitle: string;
  storyBody: string;
  missionTitle: string;
  missionBody: string;
  visionTitle: string;
  visionBody: string;
  valuesTitle: string;
  values: { title: string; body: string }[];
  teamTitle: string;
  team: { name: string; role: string; bio: string; imageUrl: string }[];
  milestonesTitle: string;
  milestones: { year: string; title: string; body: string }[];
  ctaTitle: string;
  ctaBody: string;
};

export type ServicesContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  heroImageUrl: string;
  introTitle: string;
  introBody: string;
  servicesTitle: string;
  services: { title: string; body: string }[];
  featuresTitle: string;
  features: { title: string; body: string }[];
  ctaTitle: string;
  ctaBody: string;
};

export type ContactContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  email: string;
  phone: string;
  address: string;
  hours: string;
  mapUrl: string;
  mapNote: string;
};

export type CareersContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  intro: string;
  emptyMessage: string;
};

export const defaultHomeContent: HomeContent = {
  badge: "Refillable by design",
  heroTitle: "Clean the home.\nKeep the bottle.",
  heroSubtitle:
    "A refillable glass spray bottle and a small dissolvable pod. Fill with water, drop the pod in, wait, then clean. The steps are also printed on a card with a QR code for your phone.",
  heroImageUrl: "/images/hero-bottle.jpg",
  heroImageAlt: "A refillable glass spray bottle beside a sprig of eucalyptus",
  heroCardLabel: "The routine",
  heroCardText: "Water to the line. One pod. Wait. Spray.",
  primaryCtaLabel: "Shop starter kits",
  primaryCtaHref: "/starter-kits",
  secondaryCtaLabel: "See how it works",
  secondaryCtaHref: "/how-it-works",
  highlights: ["Glass bottle", "Pod refills", "QR preparation steps"],
  introEyebrow: "How it works",
  introTitle: "Three steps, every refill",
  introBody:
    "The same routine for each bottle in the range. Always follow the time and dilution shown on the label for your product.",
  aboutTitle: "Cleaning products designed around a refill",
  aboutBody: "Renvyora designs refillable glass bottles and dissolvable pods for everyday home care. Our aim is simple: keep the bottle, refill with a small pod, and make every instruction clear.",
  missionTitle: "Our mission",
  missionBody: "To make refillable home cleaning simple, clear and dependable for every household.",
  visionTitle: "Our vision",
  visionBody: "A home care range where the bottle is kept, refills are small, and every product claim is backed by clear evidence.",
  benefitsTitle: "A smaller refill, a bottle you keep",
  benefits: [
    {
      title: "One bottle, many refills",
      body: "The glass bottle stays on the shelf. Refills arrive as small pods, not as another bottle of ready-mixed liquid.",
    },
    {
      title: "Steps at the point of use",
      body: "Every label can carry a QR code that opens the preparation steps for that exact batch.",
    },
    {
      title: "Less to store and post",
      body: "Pods take less shelf space than bottles. Packaging choices are being reviewed with the operations team.",
    },
  ],
  uspsTitle: "Why Renvyora",
  usps: [
    {
      title: "Refill-first design",
      body: "The glass bottle is made to be kept. Refill pods cut the packaging that arrives at your door.",
    },
    {
      title: "Clear instructions",
      body: "Preparation steps live on the label and on the QR page for the exact batch in your hand.",
    },
    {
      title: "Honest information",
      body: "We publish product claims and environmental figures only when they are measured and checked.",
    },
  ],
  servicesTitle: "Our services",
  servicesBody: "Support for homes, products and refills, all in one place.",
  services: [
    {
      title: "Home cleaning products",
      body: "Refillable bottles, pods and starter kits for daily cleaning routines.",
    },
    {
      title: "Refill subscriptions",
      body: "Planned refill deliveries you can pause, skip or cancel from your account.",
    },
    {
      title: "Customer support",
      body: "Help with orders, products and safety questions through your account.",
    },
  ],
  featuredTitle: "Start with a kit. Refill forever.",
  featuredBody: "Starter kits, refill pods and bundles for the home.",
  testimonialsTitle: "What customers say",
  testimonialsBody: "Reviewed feedback from customers of Renvyora.",
  faqTitle: "Common questions",
  faqBody: "Short answers. If something is missing, support can help.",
  ctaTitle: "Start with one bottle. Refill the rest.",
  ctaBody:
    "Pick a kit for the room you clean most. Add refills when the pods run low.",
  ctaPrimaryLabel: "Shop all products",
  ctaPrimaryHref: "/products",
  ctaSecondaryLabel: "How it works",
  ctaSecondaryHref: "/how-it-works",
  contactTitle: "Talk to us",
  contactBody: "Questions about a product, an order or a partnership? Send a message.",
  contactEmail: "support@renvyora.example",
  contactPhone: "",
  contactAddress: "United Kingdom",
  contactHours: "Monday to Friday, 09:00 to 17:00",
  mapUrl: "https://www.openstreetmap.org/",
};

export const defaultAboutContent: AboutContent = {
  eyebrow: "About Renvyora",
  title: "A cleaner home, with less packaging",
  subtitle:
    "Renvyora designs refillable glass bottles and dissolvable cleaning pods for everyday home care.",
  heroImageUrl: "/images/starter-kit.jpg",
  backgroundTitle: "Our background",
  backgroundBody:
    "Renvyora started from a simple idea: the cleaning bottle on your shelf should stay, while the refill arrives small. We build refillable glass spray bottles and dissolvable pods that fit into an existing cleaning routine.",
  storyTitle: "Our story",
  storyBody:
    "We began by testing one bottle and one pod. The routine was simple: fill the bottle with water, add a pod, wait, then clean. From there we built starter kits, refill packs and a customer account area for orders and support.",
  missionTitle: "Our mission",
  missionBody:
    "To make refillable home cleaning simple, clear and dependable for every household.",
  visionTitle: "Our vision",
  visionBody:
    "A home care range where the bottle is kept, refills are small, and every product claim is backed by clear evidence.",
  valuesTitle: "Our core values",
  values: [
    { title: "Clarity", body: "We explain how our products work in plain words." },
    { title: "Care", body: "We design for the home, the people in it and the environment." },
    { title: "Honesty", body: "We publish claims and figures only when they are checked." },
  ],
  teamTitle: "Our team",
  team: [],
  milestonesTitle: "Milestones",
  milestones: [],
  ctaTitle: "Explore the range",
  ctaBody: "See the bottles, pods and kits that make up our refill system.",
};

export const defaultServicesContent: ServicesContent = {
  eyebrow: "Services and products",
  title: "Refillable cleaning, from kit to refill",
  subtitle:
    "Browse our services, then explore the catalogue of bottles, pods and kits.",
  heroImageUrl: "/images/hero-bottle.jpg",
  introTitle: "Products built around one bottle",
  introBody:
    "Every service below connects to the same refillable product system. Product details, prices and availability come from the live catalogue.",
  servicesTitle: "What we offer",
  services: defaultHomeContent.services,
  featuresTitle: "Product features",
  features: [
    { title: "Refillable glass bottle", body: "A bottle designed to be reused with every refill pod." },
    { title: "Dissolvable pods", body: "Lightweight refills that take less storage space." },
    { title: "QR preparation steps", body: "Batch-specific steps you can open on your phone." },
  ],
  ctaTitle: "Ready to start?",
  ctaBody: "Pick a starter kit or browse the full product range.",
};

export const defaultContactContent: ContactContent = {
  eyebrow: "Contact",
  title: "Tell us what happened",
  subtitle:
    "Include the order number if you have one. For a safety concern, tell us the product name, the batch code from the label and what went wrong.",
  email: "support@renvyora.example",
  phone: "",
  address: "United Kingdom",
  hours: "Monday to Friday, 09:00 to 17:00",
  mapUrl: "https://www.openstreetmap.org/",
  mapNote: "Map location is shown once a business address is confirmed.",
};

export const defaultCareersContent: CareersContent = {
  eyebrow: "Careers",
  title: "Work with Renvyora",
  subtitle:
    "We look for people who care about clear products, careful operations and honest communication.",
  intro:
    "Open roles appear below. Each listing shows the department, location, employment type and deadline. Apply online with your CV.",
  emptyMessage: "No open roles right now. Check back soon.",
};

export const PAGE_DEFAULTS = {
  home: {
    title: "Renvyora — refillable cleaning, made simple",
    summary: defaultHomeContent.heroSubtitle,
    content: defaultHomeContent as unknown as Record<string, unknown>,
  },
  about: {
    title: "About us",
    summary: defaultAboutContent.subtitle,
    content: defaultAboutContent as unknown as Record<string, unknown>,
  },
  services: {
    title: "Services and products",
    summary: defaultServicesContent.subtitle,
    content: defaultServicesContent as unknown as Record<string, unknown>,
  },
  contact: {
    title: "Contact us",
    summary: defaultContactContent.subtitle,
    content: defaultContactContent as unknown as Record<string, unknown>,
  },
  careers: {
    title: "Careers",
    summary: defaultCareersContent.subtitle,
    content: defaultCareersContent as unknown as Record<string, unknown>,
  },
} as const;

export type PageSlug = keyof typeof PAGE_DEFAULTS;

export function parseContent<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return { ...fallback, ...(parsed as object) } as T;
    }
  } catch {
    // fall through to defaults
  }
  return fallback;
}

/** Convert an array of objects to one line per row with " | " separators. */
export function itemsToText(
  items: Record<string, string>[] | undefined,
  keys: string[],
): string {
  if (!items?.length) return "";
  return items
    .map((item) => keys.map((key) => String(item[key] ?? "")).join(" | "))
    .join("\n");
}

/** Convert "Title | Body" lines back into objects. Empty lines are ignored. */
export function textToItems(
  text: string,
  keys: string[],
): Record<string, string>[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      const item: Record<string, string> = {};
      keys.forEach((key, index) => {
        item[key] = parts[index] ?? "";
      });
      return item;
    })
    .filter((item) => Object.values(item).some(Boolean));
}

export function linesToText(lines: string[] | undefined): string {
  return (lines ?? []).join("\n");
}

export function textToLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export const defaultFaqs = [
  {
    question: "How do I prepare a refill?",
    answer:
      "Fill the bottle to the marked line with water, add one pod, and wait for the time printed on the label. Replace the trigger and it is ready. The QR page for your batch repeats the same steps.",
    category: "Products and preparation",
  },
  {
    question: "What kind of water should I use?",
    answer:
      "The label for your product will state the water type. Follow the printed instruction when the product ships.",
    category: "Products and preparation",
  },
  {
    question: "How many times can I reuse the bottle?",
    answer:
      "The bottle is designed for repeated refills. The care note on the label gives the rinse and replacement guidance.",
    category: "Products and preparation",
  },
  {
    question: "Which surfaces is each product for?",
    answer:
      "Each product page lists its intended use. Do not use a product on a surface that is not listed.",
    category: "Products and preparation",
  },
  {
    question: "Can I get refills on a schedule?",
    answer:
      "Yes. Subscriptions let you choose a planned refill interval from your account.",
    category: "Orders, refills and subscriptions",
  },
  {
    question: "Can I pause or skip a delivery?",
    answer:
      "Yes. Pause, skip and cancel controls are available from your account area.",
    category: "Orders, refills and subscriptions",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Delivery times and costs are set by the fulfilment partner and shown before payment.",
    category: "Orders, refills and subscriptions",
  },
  {
    question: "Where can I find the ingredients?",
    answer:
      "The full list is published after the formulation and label are approved. See the ingredients and safety page for our disclosure policy.",
    category: "Safety and support",
  },
  {
    question: "How do I report a problem with a product?",
    answer:
      "Contact support with the product name, the batch code from the label and what happened. Safety reports are flagged for the quality team.",
    category: "Safety and support",
  },
];

export const defaultLegal: Record<
  "privacy" | "terms",
  { title: string; summary: string; body: string; seoDescription: string }
> = {
  privacy: {
    title: "Privacy policy",
    summary:
      "What personal data the service collects, why, and how long it is kept.",
    seoDescription: "How Renvyora collects, uses and protects personal data.",
    body: `## Who controls your data
[Company legal name], [registered address], is the data controller. Contact: [privacy contact email].

## Data we collect
- Account data: name, email address, password hash, phone if given.
- Order data: items, amounts, delivery address, order status.
- Support data: ticket messages and any attachment you upload.
- Technical data: page events with a shortened IP address, only with consent.

## Why we use it
To create and secure your account, take payment, deliver an order, handle support and safety reports, and meet tax and consumer law. Marketing email is sent only with opt-in consent.

## Payment data
Card details are entered on the payment provider's hosted page. They are not stored by this service.

## How long we keep it
Orders are kept for [retention period] to meet tax law. Support tickets are kept for [retention period]. Analytics events are kept for 13 months. Exact periods are set by the business.

## Your rights
You can request access, correction, export or deletion of your data. Write to [privacy contact email]. Some records must be kept for legal reasons.

## Cookies
Essential cookies keep you signed in and protect forms. Analytics and marketing cookies are off until you accept them in the consent banner.

## Complaints
You may complain to [supervisory authority name]. We ask that you contact us first so we can try to resolve the issue.`,
  },
  terms: {
    title: "Terms of service",
    summary: "The rules for buying, paying for and using a Renvyora product.",
    seoDescription: "Terms that apply when you use the Renvyora website and shop.",
    body: `## Who we are
These terms are between you and [Company legal name], trading as [trading name], registered in [country].

## Website use
You agree to use this website only for lawful purposes and not to interfere with its operation or security.

## Orders
An order is an offer to buy. The contract forms when we confirm the order by email. We may decline an order if an item is unavailable or a price error is obvious.

## Prices and payment
Prices are shown in [currency] and include [tax treatment]. Delivery is charged separately and is shown before payment. Payment is taken on the hosted payment page of our provider.

## Delivery
Delivery times are estimates. Risk passes on delivery. Report a missing or damaged parcel within [number] days.

## Subscriptions
A subscription renews at the chosen interval until you pause, skip or cancel. You can change or cancel from your account before the next charge. No minimum term applies.

## Right to cancel
Consumer cancellation rights and any exclusions, such as opened refill packs, are set by [consumer law]. The approved wording is required before launch.

## Product use
Use each product only as the approved label instructs. Do not mix products. Keep them out of reach of children and pets.

## Liability
Liability is limited as allowed by [applicable law]. Nothing in these terms limits liability that cannot be limited by law.

## Governing law
These terms are governed by the law of [country].`,
  },
};
