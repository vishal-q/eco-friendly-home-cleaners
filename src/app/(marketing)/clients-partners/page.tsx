import type { Metadata } from "next";
import { ExternalLink, Handshake } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { getActiveClients } from "@/lib/cms/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clients and partners",
  description: "The clients and partners who work with Renvyora.",
};

export default async function ClientsPartnersPage() {
  const entries = await getActiveClients();
  const groups = [
    { type: "CLIENT", title: "Our clients" },
    { type: "PARTNER", title: "Our partners" },
  ] as const;

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Clients and partners" }]}
        className="mb-5"
      />
      <div className="mb-8 max-w-2xl space-y-2">
        <p className="eyebrow">Clients and partners</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Who we work with
        </h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          A record of the clients and partners who work with Renvyora.
        </p>
      </div>

      {entries.length ? (
        <div className="space-y-12">
          {groups.map((group) => {
            const list = entries.filter((entry) => entry.type === group.type);
            if (!list.length) return null;
            return (
              <section key={group.type} className="space-y-5">
                <h2 className="font-display text-2xl text-forest-950">{group.title}</h2>
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((entry) => (
                    <li key={entry.id} className="flex flex-col gap-3 rounded-2xl border border-sand-200 bg-white p-5 shadow-soft">
                      <div className="flex items-center gap-3">
                        {entry.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={entry.logoUrl}
                            alt={`${entry.name} logo`}
                            className="h-12 w-12 rounded-lg border border-sand-200 bg-sand-50 object-contain p-1"
                          />
                        ) : (
                          <span className="grid size-12 place-items-center rounded-lg bg-forest-50 text-forest-700">
                            <Handshake className="size-5" aria-hidden="true" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg text-forest-950">{entry.name}</h3>
                          {entry.category ? (
                            <Badge tone="neutral">{entry.category}</Badge>
                          ) : null}
                        </div>
                      </div>
                      {entry.description ? (
                        <p className="text-sm leading-relaxed text-ink-600">{entry.description}</p>
                      ) : null}
                      {entry.partnershipDetails ? (
                        <p className="text-xs leading-relaxed text-ink-500">{entry.partnershipDetails}</p>
                      ) : null}
                      {entry.websiteUrl ? (
                        <a
                          href={entry.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-forest-800 underline underline-offset-4"
                        >
                          Visit website <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Handshake className="size-5" aria-hidden="true" />}
          title="No clients or partners published yet"
          description="Client and partner entries added in the CMS appear here."
        />
      )}
    </div>
  );
}
