import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, Tags } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { PageEditor } from "@/components/admin/cms/content-editor";
import { PAGE_FIELDS } from "@/lib/cms/page-fields";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Services and products" };

export default async function AdminCmsServicesPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title="Services and products"
        description="Edit the services page content here. Products, categories, prices and stock stay in the existing catalogue modules, so there is one product system."
        action={
          isAdmin ? (
            <div className="flex flex-wrap gap-2">
              <Link href="/admin/products" className={buttonStyles({ variant: "outline", size: "sm" })}>
                <Boxes className="size-4" aria-hidden="true" /> Products
              </Link>
              <Link href="/admin/categories" className={buttonStyles({ variant: "outline", size: "sm" })}>
                <Tags className="size-4" aria-hidden="true" /> Categories
              </Link>
            </div>
          ) : null
        }
      />
      {!isAdmin ? (
        <p className="rounded-lg border border-info-700/20 bg-info-50 px-4 py-3 text-sm text-info-700">
          Product and category editing is available to Super Admins in the catalogue modules. Products marked as featured appear on the homepage and services page.
        </p>
      ) : null}
      <PageEditor
        resource="pages"
        slug="services"
        heading="Services page"
        description="Edit the heading, introduction, service list and feature list."
        fields={PAGE_FIELDS.services}
        publicHref="/services"
        canPublish={isAdmin}
      />
    </div>
  );
}
