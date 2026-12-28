import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Table, Td, Th } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Audit log" };

const perPage = 50;

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(Number(params.page ?? 1) || 1, 1);

  const where = {
    ...(params.action ? { action: params.action } : {}),
    ...(params.q
      ? { OR: [{ entityType: { contains: params.q } }, { entityId: { contains: params.q } }] }
      : {}),
  };

  const [rows, total, actions] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        beforeJson: true,
        afterJson: true,
        createdAt: true,
        actor: { select: { email: true } },
      },
    }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ distinct: ["action"], select: { action: true }, orderBy: { action: "asc" } }),
  ]);

  const pages = Math.max(Math.ceil(total / perPage), 1);
  const pageLink = (next: number) => {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.action) search.set("action", params.action);
    search.set("page", String(next));
    return `/admin/audit?${search.toString()}`;
  };
  const shorten = (value: string | null) => (value && value.length > 90 ? `${value.slice(0, 90)}…` : value ?? "—");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compliance"
        title="Audit log"
        description="Append-only record of privileged actions. No route can write to this table except through an audited action."
      />

      <Card>
        <CardHeader title="Filter" description={`${total} entries`} />
        <CardBody>
          <form method="get" className="flex flex-wrap items-end gap-2">
            <label className="space-y-1.5 text-sm font-medium text-ink-800">
              Search
              <input name="q" type="search" defaultValue={params.q} placeholder="Entity or entity id" className="h-11 w-full rounded-lg border border-sand-300 bg-white px-3.5 text-sm sm:w-64" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-ink-800">
              Action
              <select name="action" defaultValue={params.action ?? ""} className="h-11 w-full rounded-lg border border-sand-300 bg-white px-3 text-sm sm:w-64">
                <option value="">All actions</option>
                {actions.map((row) => <option key={row.action} value={row.action}>{row.action}</option>)}
              </select>
            </label>
            <Button type="submit">Apply</Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Entries" description="Newest first." />
        <CardBody className="p-0">
          {rows.length ? (
            <Table caption="Audit log" minWidth="64rem">
              <thead>
                <tr><Th>When</Th><Th>Admin</Th><Th>Action</Th><Th>Entity</Th><Th>Before</Th><Th>After</Th></tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <Td className="whitespace-nowrap text-xs text-ink-500">{new Date(row.createdAt).toLocaleString("en-IN")}</Td>
                    <Td className="text-xs">{row.actor?.email ?? "system"}</Td>
                    <Td><span className="rounded bg-sand-100 px-1.5 py-0.5 font-mono text-[0.7rem] text-ink-700">{row.action}</span></Td>
                    <Td className="text-xs">
                      <span className="block">{row.entityType}</span>
                      <span className="block font-mono text-[0.65rem] text-ink-400">{row.entityId ?? "—"}</span>
                    </Td>
                    <Td className="max-w-56 font-mono text-[0.65rem] text-ink-500">
                      <span className="block truncate" title={row.beforeJson ?? ""}>{shorten(row.beforeJson)}</span>
                    </Td>
                    <Td className="max-w-56 font-mono text-[0.65rem] text-ink-500">
                      <span className="block truncate" title={row.afterJson ?? ""}>{shorten(row.afterJson)}</span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="No audit entries" description="Admin actions are recorded here as soon as they happen." />
          )}
        </CardBody>
      </Card>

      {pages > 1 ? (
        <div className="flex items-center justify-between text-sm text-ink-500">
          <span>Page {page} of {pages}</span>
          <div className="flex gap-2">
            {page > 1 ? <Link href={pageLink(page - 1)} className="rounded-md border border-sand-200 bg-white px-3 py-1.5 hover:bg-sand-100">Previous</Link> : null}
            {page < pages ? <Link href={pageLink(page + 1)} className="rounded-md border border-sand-200 bg-white px-3 py-1.5 hover:bg-sand-100">Next</Link> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
