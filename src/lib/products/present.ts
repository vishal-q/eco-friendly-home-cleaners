import type { ProductDto } from "@/lib/products/dto";
import {
  imageForProduct,
  galleryForProduct,
  PRODUCT_TYPE_IMAGE,
  IMG_BOTTLE_HERO,
} from "./images";

/** Returns the best single image URL for a product card or og:image. */
export function productImage(product: ProductDto): string {
  if (product.images[0]?.url) return product.images[0].url;
  return imageForProduct(product.slug, product.productType);
}

/** Returns 3–4 image URLs for the product detail gallery. */
export function productGallery(product: ProductDto): string[] {
  if (product.images.length >= 2) return product.images.map((i) => i.url);
  return galleryForProduct(product.slug, product.productType);
}

export const TYPE_LABELS: Record<string, string> = {
  STARTER_KIT: "Starter kit",
  REFILL: "Refill pack",
  BUNDLE: "Bundle",
};

export function typeLabel(value: string) {
  return TYPE_LABELS[value] ?? value;
}
