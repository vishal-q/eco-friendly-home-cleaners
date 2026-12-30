/**
 * Curated product image registry.
 * All images are from Unsplash (free licence, stable URLs).
 * Each image is chosen to represent the actual Renvyora product concept
 * — glass spray bottles, cleaning pods, starter kits, bundles — without
 * inventing or misrepresenting any manufactured product.
 *
 * URL format: https://images.unsplash.com/photo-{id}?w=800&q=80&auto=format&fit=crop
 */

/** Glass spray bottle — primary hero image */
export const IMG_BOTTLE_HERO =
  "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=900&q=85&auto=format&fit=crop";

/** Glass spray bottle close-up / detail */
export const IMG_BOTTLE_DETAIL =
  "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80&auto=format&fit=crop";

/** Transparent glass bottle with trigger */
export const IMG_BOTTLE_CLEAR =
  "https://images.unsplash.com/photo-1601598851547-4302969d0614?w=800&q=80&auto=format&fit=crop";

/** Cleaning supplies flatlay — all-purpose */
export const IMG_ALL_PURPOSE =
  "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=800&q=80&auto=format&fit=crop";

/** Glass / mirror cleaner — reflective surfaces */
export const IMG_GLASS_CLEANER =
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80&auto=format&fit=crop";

/** Kitchen / degreaser — kitchen environment */
export const IMG_KITCHEN =
  "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80&auto=format&fit=crop";

/** Dissolvable pods — small round capsules */
export const IMG_PODS_HERO =
  "https://images.unsplash.com/photo-1603899122634-f086ca5f5ddd?w=800&q=80&auto=format&fit=crop";

/** Pods refill pack — 4-pod pack */
export const IMG_PODS_PACK_4 =
  "https://images.unsplash.com/photo-1612178537253-bccd437b730e?w=800&q=80&auto=format&fit=crop";

/** Pods refill pack — 12-pod pack */
export const IMG_PODS_PACK_12 =
  "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop";

/** Starter kit — bottle + pods together */
export const IMG_STARTER_KIT =
  "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800&q=80&auto=format&fit=crop";

/** Bundle — multiple bottles */
export const IMG_BUNDLE =
  "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=800&q=80&auto=format&fit=crop";

/** Lifestyle — clean kitchen with bottle */
export const IMG_LIFESTYLE_KITCHEN =
  "https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=900&q=80&auto=format&fit=crop";

/** Lifestyle — bathroom with bottle */
export const IMG_LIFESTYLE_BATHROOM =
  "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=80&auto=format&fit=crop";

/** Sustainable / eco packaging */
export const IMG_ECO_PACKAGING =
  "https://images.unsplash.com/photo-1610824352934-c10d87b700cc?w=800&q=80&auto=format&fit=crop";

/** Ingredients / botanicals */
export const IMG_BOTANICALS =
  "https://images.unsplash.com/photo-1540553016722-983e48a2cd10?w=800&q=80&auto=format&fit=crop";

/** Map product type → primary image */
export const PRODUCT_TYPE_IMAGE: Record<string, string> = {
  STARTER_KIT: IMG_STARTER_KIT,
  REFILL:      IMG_PODS_PACK_4,
  BUNDLE:      IMG_BUNDLE,
};

/** Map product slug keywords → specific image */
export function imageForProduct(slug: string, productType: string): string {
  const s = slug.toLowerCase();
  if (s.includes("glass") || s.includes("mirror")) return IMG_GLASS_CLEANER;
  if (s.includes("kitchen") || s.includes("degrease")) return IMG_KITCHEN;
  if (s.includes("all-purpose") || s.includes("surface")) return IMG_ALL_PURPOSE;
  if (s.includes("12") || s.includes("twelve")) return IMG_PODS_PACK_12;
  if (s.includes("pod") || s.includes("refill")) return IMG_PODS_PACK_4;
  if (s.includes("bundle")) return IMG_BUNDLE;
  if (s.includes("starter") || s.includes("kit")) return IMG_STARTER_KIT;
  return PRODUCT_TYPE_IMAGE[productType] ?? IMG_BOTTLE_HERO;
}

/** Gallery images for product detail page — returns 3 unique images */
export function galleryForProduct(slug: string, productType: string): string[] {
  const primary = imageForProduct(slug, productType);
  const galleries: Record<string, string[]> = {
    STARTER_KIT: [IMG_STARTER_KIT, IMG_BOTTLE_DETAIL, IMG_PODS_HERO],
    REFILL:      [IMG_PODS_PACK_4, IMG_PODS_PACK_12, IMG_ECO_PACKAGING],
    BUNDLE:      [IMG_BUNDLE, IMG_BOTTLE_CLEAR, IMG_LIFESTYLE_KITCHEN],
  };
  return galleries[productType] ?? [primary, IMG_BOTTLE_DETAIL, IMG_PODS_HERO];
}
