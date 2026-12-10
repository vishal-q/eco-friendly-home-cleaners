import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { AddressBook } from "@/components/account/address-book";

export const metadata: Metadata = { title: "Addresses" };

export default function AddressesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title="Saved addresses"
        description="The delivery address used for orders and refill plans."
      />
      <Alert tone="note" title="Your addresses only">
        Addresses are tied to your account and checked on the server for every
        read and write. Orders keep a copy of the address used at purchase time.
      </Alert>
      <AddressBook />
    </div>
  );
}
