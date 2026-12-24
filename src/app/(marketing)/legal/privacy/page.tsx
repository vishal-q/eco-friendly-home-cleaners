import type { Metadata } from "next";
import { LegalBody, LegalScreen } from "@/components/cms/legal-document";
import { getPublishedLegal } from "@/lib/cms/data";
import { canPreviewCms } from "@/lib/cms/preview";
import { PreviewBanner } from "@/components/cms/preview-banner";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getPublishedLegal("privacy");
  return {
    title: doc.seoTitle || doc.title,
    description: doc.seoDescription || doc.summary,
  };
}

export default async function PrivacyPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const previewParams = await searchParams;
  const preview = previewParams.preview === "1" && (await canPreviewCms());
  const doc = await getPublishedLegal("privacy", preview);
  return (
    <>
      <PreviewBanner status={doc.status} />
      <LegalScreen>
        <LegalBody
          title={doc.title}
          summary={doc.summary}
          body={doc.body}
          lastUpdated={doc.lastUpdated}
        />
      </LegalScreen>
    </>
  );
}
