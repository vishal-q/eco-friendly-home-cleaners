/** Public shape of a product. Shared by the API and the frontend. */
export type ProductVariantDto = {
  id: string;
  sku: string;
  label: string;
  priceMinor: number;
  currency: string;
  isActive: boolean;
};

export type ProductDto = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  shortDescription: string | null;
  fullDescription: string | null;
  productType: string;
  status: string;
  isDemo: boolean;
  category: { slug: string; name: string };
  priceFromMinor: number | null;
  salePriceMinor: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  pricePerRefillMinor: number | null;
  pricePer500mlMinor: number | null;
  currency: string;
  ingredients: string | null;
  usageInstructions: string | null;
  safetyInfo: string | null;
  kitContents: string[];
  variants: ProductVariantDto[];
  images: { id: string; url: string; alt: string }[];
  updatedAt: string;
};

export type ProductListResponse = {
  items: ProductDto[];
  meta: { page: number; perPage: number; total: number };
};
