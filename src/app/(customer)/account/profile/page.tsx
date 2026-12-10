import type { Metadata } from "next";
import { KeyRound, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requirePageUser } from "@/lib/auth/page-guards";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requirePageUser("/account/profile");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title="Profile"
        description="Your name, sign-in details and privacy controls."
      />

      <Alert tone="note" title="Profile editing is not connected yet">
        Your details are read from the signed-in account. Saving changes needs
        the account form, which arrives in a later phase. Sign out from the
        header at any time.
      </Alert>

      <Card>
        <CardHeader
          title="Personal details"
          description="Only the fields needed to deliver an order and contact you."
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" name="name" defaultValue={user.name} disabled />
            <Input
              label="Email address"
              name="email"
              type="email"
              defaultValue={user.email}
              disabled
            />
          </div>
          <Input
            label="Phone (optional)"
            name="phone"
            type="tel"
            placeholder="Not set"
            disabled
          />
          <Button disabled>Save changes</Button>
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Sign-in and security"
            description="Your session is active on this device."
          />
          <CardBody className="space-y-3">
            <p className="flex items-start gap-2 text-sm text-ink-600">
              <KeyRound className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
              Passwords are stored as an Argon2id hash. Nobody can read them back.
            </p>
            <p className="flex items-start gap-2 text-sm text-ink-600">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
              Two-step sign-in is optional for customers and not available yet.
            </p>
            <Button variant="outline" disabled>
              Change password
            </Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Your data"
            description="Export or delete your account data."
          />
          <CardBody className="space-y-3">
            <p className="text-sm text-ink-600">
              An export is prepared on the server and sent as a download. Deletion
              removes your account and keeps only records that tax law requires.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled>
                Request an export
              </Button>
              <Button variant="danger" disabled leftIcon={<Trash2 className="size-4" aria-hidden="true" />}>
                Delete account
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
