import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, FileText, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { listProductsForStaff } from "@/lib/services/product.service";

export const metadata: Metadata = { title: "Content studio" };

export default async function ContentStudioPage() {
  const { items: products, meta } = await listProductsForStaff({
    page: 1,
    perPage: 4,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Product and Content Manager"
        title="Content studio"
        description="Product listings, prices, pages and FAQs."
      />

      <Alert tone="note" title="Content is read-only in this build">
        The catalog below is the placeholder data used by the storefront. Editing
        needs the product API and an approval step, which arrive in later phases.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Products on record" value={String(meta.total)} hint="Drafts and live rows" icon={<Boxes className="size-4" />} tone="warning" />
        <StatCard label="Pages in draft" value="6" hint="Legal and support pages" icon={<FileText className="size-4" />} />
        <StatCard label="Awaiting QA sign-off" value="0" hint="No batches yet" icon={<ShieldCheck className="size-4" />} />
      </div>

      <Card>
        <CardHeader
          title="Catalog snapshot"
          description="The same records the storefront reads."
          action={
            <Link href="/content-studio/products" className={buttonStyles({ variant: "outline", size: "sm" })}>
              Manage products
            </Link>
          }
        />
        <CardBody className="grid gap-2 sm:grid-cols-2">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-sand-200 px-3 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-ink-900">{product.name}</p>
                <p className="text-xs text-ink-500">{product.category.name}</p>
              </div>
              <Badge tone={product.status === "ACTIVE" ? "success" : "warning"}>
                {product.status}
              </Badge>
            </div>
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Publishing rules" />
        <CardBody>
          <ul className="space-y-2 text-sm text-ink-600">
            {[
              "A product cannot be published with an empty ingredient statement after launch.",
              "A batch instruction must be signed off by QA before its QR code is printed.",
              "Price changes are audited with the old and new value.",
              "Marketing copy cannot state a certification or an environmental figure that has no evidence.",
            ].map((item) => (
              <li
                key={item}
                className="rounded-md border border-sand-200 bg-sand-50/60 px-3 py-2"
              >
                {item}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
