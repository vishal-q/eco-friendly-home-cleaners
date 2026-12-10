import type { Metadata } from "next";
import { UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Users and roles" };

const roles = [
  { name: "Customer", scope: "Own orders, subscriptions, tickets and feedback", tone: "neutral" as const },
  { name: "Support Agent", scope: "Ticket queue, replies, order lookup", tone: "info" as const },
  { name: "Product/Content Manager", scope: "Products, prices, pages, FAQs", tone: "sand" as const },
  { name: "QA/Regulatory", scope: "Batch sign-off, safety review, audit read", tone: "success" as const },
  { name: "Admin", scope: "Users, roles, refunds, store settings, audit", tone: "danger" as const },
];

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Users and roles"
        description="Staff accounts, role assignment and suspension."
        action={
          <Button leftIcon={<UserPlus className="size-4" aria-hidden="true" />} disabled>
            Invite staff member
          </Button>
        }
      />

      <Alert tone="note" title="User management is not connected">
        There are no accounts yet. The controls below are inactive because the
        user API and role checks arrive in Phase 5.
      </Alert>

      <Card>
        <CardHeader title="Find a user" description="Search by email or name." />
        <CardBody className="grid gap-3 sm:grid-cols-[1fr_12rem]">
          <Input label="Search" name="user-search" type="search" placeholder="name@example.com" disabled />
          <Select label="Role" name="role-filter" disabled>
            <option>All roles</option>
            {roles.map((role) => (
              <option key={role.name}>{role.name}</option>
            ))}
          </Select>
        </CardBody>
      </Card>

      <EmptyState
        icon={<Users className="size-5" aria-hidden="true" />}
        title="No user accounts"
        description="Customers appear after sign-up. Staff accounts are created by an admin and must use two-step sign-in."
      />

      <Card>
        <CardHeader
          title="Role reference"
          description="The five roles in this product and what each one reaches."
        />
        <CardBody className="p-0">
          <Table caption="Role reference" minWidth="34rem">
            <thead>
              <tr>
                <Th>Role</Th>
                <Th>Can access</Th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role.name}>
                  <Td>
                    <Badge tone={role.tone}>{role.name}</Badge>
                  </Td>
                  <Td className="text-ink-600">{role.scope}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
