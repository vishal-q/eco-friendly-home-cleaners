"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShieldCheck, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Alert } from "@/components/ui/alert";
import { Input, Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

type UserRow = {
  id: string;
  name: string;
  email: string;
  status: string;
  roles: string[];
  createdAt: string;
};

const roles = ["CUSTOMER", "SUPPORT_AGENT", "PRODUCT_CONTENT_MANAGER", "EDITOR", "QA_REGULATORY", "ADMIN"];

export function UsersManager({ currentUserId }: { currentUserId: string }) {
  const { toast } = useToast();
  const [items, setItems] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [pendingRole, setPendingRole] = useState<{ user: UserRow; role: string } | null>(null);
  const [pendingStatus, setPendingStatus] = useState<UserRow | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/users?perPage=100", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error?.message ?? "Could not load users.");
      setItems(body.data as UserRow[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = items.filter((user) => {
    const term = query.trim().toLowerCase();
    if (term && !`${user.name} ${user.email}`.toLowerCase().includes(term)) return false;
    if (roleFilter && !user.roles.includes(roleFilter)) return false;
    return true;
  });

  async function changeRole() {
    if (!pendingRole) return;
    setWorking(true);
    const response = await fetch(`/api/v1/admin/users/${pendingRole.user.id}/role`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role: pendingRole.role }),
    });
    const body = await response.json().catch(() => null);
    setWorking(false);
    setPendingRole(null);
    if (!response.ok) {
      toast({ tone: "error", title: "Role not changed", description: body?.error?.message });
      return;
    }
    toast({ tone: "success", title: "Role updated", description: "Open sessions for this user were ended." });
    await load();
  }

  async function changeStatus() {
    if (!pendingStatus) return;
    setWorking(true);
    const next = pendingStatus.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    const response = await fetch(`/api/v1/admin/users/${pendingStatus.id}/status`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    const body = await response.json().catch(() => null);
    setWorking(false);
    setPendingStatus(null);
    if (!response.ok) {
      toast({ tone: "error", title: "Status not changed", description: body?.error?.message });
      return;
    }
    toast({ tone: "success", title: next === "ACTIVE" ? "Account activated" : "Account suspended" });
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <Input label="Search users" name="user-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full sm:w-60" placeholder="name@example.com" />
          <Select label="Role" name="role-filter" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-full sm:w-56">
            <option value="">All roles</option>
            {roles.map((role) => <option key={role} value={role}>{role}</option>)}
          </Select>
        </div>
        <Button variant="outline" onClick={() => void load()} leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}>
          Refresh
        </Button>
      </div>

      {error ? <Alert tone="danger" title="Users did not load">{error}</Alert> : null}

      <Card>
        <CardHeader title="Accounts" description={loading ? "Loading…" : `${visible.length} of ${items.length} accounts`} />
        <CardBody className="p-0">
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-ink-500">Loading accounts…</p>
          ) : visible.length ? (
            <Table caption="Accounts" minWidth="56rem">
              <thead>
                <tr>
                  <Th>User</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th>Joined</Th>
                  <Th align="right">Access</Th>
                </tr>
              </thead>
              <tbody>
                {visible.map((user) => {
                  const isSelf = user.id === currentUserId;
                  return (
                    <tr key={user.id}>
                      <Td>
                        <span className="font-medium text-ink-900">{user.name}</span>
                        <span className="block text-xs text-ink-400">{user.email}</span>
                      </Td>
                      <Td>
                        <Select
                          label=""
                          aria-label={`Role for ${user.name}`}
                          value={user.roles[0] ?? "CUSTOMER"}
                          disabled={isSelf}
                          onChange={(event) => setPendingRole({ user, role: event.target.value })}
                          className="h-9 w-56 text-xs"
                        >
                          {roles.map((role) => <option key={role} value={role}>{role}</option>)}
                        </Select>
                      </Td>
                      <Td>
                        <Badge tone={user.status === "ACTIVE" ? "success" : "danger"}>{user.status}</Badge>
                      </Td>
                      <Td className="text-xs text-ink-500">{new Date(user.createdAt).toLocaleDateString("en-IN")}</Td>
                      <Td align="right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isSelf}
                          onClick={() => setPendingStatus(user)}
                          leftIcon={user.status === "ACTIVE" ? <UserX className="size-3.5" aria-hidden="true" /> : <ShieldCheck className="size-3.5" aria-hidden="true" />}
                        >
                          {user.status === "ACTIVE" ? "Suspend" : "Activate"}
                        </Button>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <EmptyState
              icon={<ShieldCheck className="size-5" aria-hidden="true" />}
              title="No accounts match"
              description="Staff accounts are provisioned by an administrator. Customers appear after sign-up."
            />
          )}
        </CardBody>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingRole)}
        tone="primary"
        title={`Change role to ${pendingRole?.role ?? ""}?`}
        description="The new role applies at once and every open session for this user is ended. Role changes are written to the audit log."
        confirmLabel="Change role"
        loading={working}
        onConfirm={() => void changeRole()}
        onCancel={() => setPendingRole(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title={pendingStatus?.status === "ACTIVE" ? `Suspend ${pendingStatus?.name}?` : `Activate ${pendingStatus?.name}?`}
        description={
          pendingStatus?.status === "ACTIVE"
            ? "The account cannot sign in and every open session is ended. No data is deleted."
            : "The account can sign in again."
        }
        confirmLabel={pendingStatus?.status === "ACTIVE" ? "Suspend account" : "Activate account"}
        loading={working}
        onConfirm={() => void changeStatus()}
        onCancel={() => setPendingStatus(null)}
      />
    </div>
  );
}
