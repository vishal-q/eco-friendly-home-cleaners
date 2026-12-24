export function CmsPageLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="container-page py-12" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="animate-pulse space-y-4" aria-hidden="true">
        <div className="h-3 w-28 rounded bg-sand-200" />
        <div className="h-10 w-2/3 max-w-xl rounded-lg bg-sand-200" />
        <div className="h-4 w-full max-w-2xl rounded bg-sand-200/80" />
        <div className="h-4 w-5/6 max-w-xl rounded bg-sand-200/80" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-44 rounded-2xl bg-sand-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
