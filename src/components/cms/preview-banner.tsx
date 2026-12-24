export function PreviewBanner({ status }: { status: string }) {
  if (status === "PUBLISHED" || status === "DEFAULT") return null;
  return (
    <div className="border-b border-warning-500/30 bg-warning-50">
      <div className="container-page py-2 text-center text-xs font-medium text-warning-700">
        Draft preview — this content is not visible to the public or to search engines.
      </div>
    </div>
  );
}
