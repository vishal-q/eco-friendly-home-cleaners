import type { Metadata } from "next";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { UsersManager } from "@/components/admin/users-manager";
import { requirePageRole } from "@/lib/auth/page-guards";

export const metadata: Metadata = { title: "Users and roles" };

export default async function AdminUsersPage() {
  const user = await requirePageRole(["ADMIN"], "/admin/users");
  const roleRows = await prisma.role.findMany({
    orderBy: { name: "asc" },
    select: { name: true, description: true, _count: { select: { users: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Users and roles"
        description="Staff and customer accounts. Role and status changes are enforced on the server and audited."
      />
      <UsersManager currentUserId={user.id} />

      <div className="rounded-xl border border-sand-200 bg-white p-5 shadow-soft">
        <h2 className="font-display text-lg text-forest-950">Role reference</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {roleRows.map((role) => (
            <li key={role.name} className="flex items-start justify-between gap-3 rounded-lg border border-sand-200 px-3 py-2">
              <div>
                <p className="text-sm font-medium text-ink-900">{role.name}</p>
                <p className="text-xs text-ink-500">{role.description}</p>
              </div>
              <span className="shrink-0 text-xs text-ink-400">{role._count.users} users</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
