import type { ProductDto } from "@/lib/products/dto";

const fallbackByType: Record<string, string> = {
  STARTER_KIT: "/images/starter-kit.jpg",
  REFILL: "/images/pods.jpg",
  BUNDLE: "/images/bottle-detail.jpg",
};

export function productImage(product: ProductDto): string {
  return product.images[0]?.url ?? fallbackByType[product.productType] ?? "/images/hero-bottle.jpg";
}

export function productGallery(product: ProductDto): string[] {
  const urls = product.images.map((image) => image.url);
  if (urls.length) return urls;
  return [
    productImage(product),
    "/images/pods.jpg",
    "/images/hero-bottle.jpg",
  ];
}

export const TYPE_LABELS: Record<string, string> = {
  STARTER_KIT: "Starter kit",
  REFILL: "Refill pack",
  BUNDLE: "Bundle",
};

export function typeLabel(value: string) {
  return TYPE_LABELS[value] ?? value;
}
