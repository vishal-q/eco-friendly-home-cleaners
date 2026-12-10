"use client";

import { useCallback, useEffect, useState } from "react";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Alert } from "@/components/ui/alert";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

type Address = {
  id: string;
  label: string | null;
  recipient: string;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

const blank = {
  label: "",
  recipient: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "United Kingdom",
};

export function AddressBook() {
  const { toast } = useToast();
  const [items, setItems] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const response = await fetch("/api/v1/me/addresses", { cache: "no-store" });
    const body = await response.json().catch(() => null);
    if (!response.ok) setError(body?.error?.message ?? "Addresses did not load.");
    else setItems(body.data as Address[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(blank);
    setErrors({});
    setOpen(true);
  }

  function openEdit(address: Address) {
    setEditing(address);
    setForm({
      label: address.label ?? "",
      recipient: address.recipient,
      phone: address.phone ?? "",
      line1: address.line1,
      line2: address.line2 ?? "",
      city: address.city,
      region: address.region ?? "",
      postalCode: address.postalCode,
      country: address.country,
    });
    setErrors({});
    setOpen(true);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const response = await fetch(
      editing ? `/api/v1/me/addresses/${editing.id}` : "/api/v1/me/addresses",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      },
    );
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      toast({ tone: "error", title: "Address not saved" });
      return;
    }
    setOpen(false);
    toast({ tone: "success", title: editing ? "Address updated" : "Address added" });
    await load();
  }

  async function remove(address: Address) {
    const response = await fetch(`/api/v1/me/addresses/${address.id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      toast({ tone: "error", title: "Address not deleted" });
      return;
    }
    toast({ tone: "success", title: "Address deleted" });
    await load();
  }

  async function makeDefault(address: Address) {
    const response = await fetch(`/api/v1/me/addresses/${address.id}/default`, {
      method: "POST",
    });
    if (!response.ok) {
      toast({ tone: "error", title: "Could not set the default address" });
      return;
    }
    toast({ tone: "success", title: "Default address set" });
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
          Add address
        </Button>
      </div>

      {error ? (
        <Alert tone="danger" title="Addresses did not load">
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <Skeleton className="h-40 w-full" rounded="lg" />
      ) : items.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((address) => (
            <li key={address.id}>
              <Card className="h-full">
                <CardBody className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-ink-900">
                      {address.recipient}
                      <span className="block text-xs font-normal text-ink-400">
                        {address.label || "Saved address"}
                      </span>
                    </p>
                    {address.isDefault ? <Badge tone="success">Default</Badge> : null}
                  </div>
                  <p className="text-sm leading-relaxed text-ink-600">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                    <br />
                    {address.city}
                    {address.region ? `, ${address.region}` : ""}, {address.postalCode}
                    <br />
                    {address.country}
                  </p>
                  {address.phone ? (
                    <p className="text-xs text-ink-500">{address.phone}</p>
                  ) : null}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(address)}
                      leftIcon={<Pencil className="size-3.5" aria-hidden="true" />}
                    >
                      Edit
                    </Button>
                    {!address.isDefault ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void makeDefault(address)}
                        leftIcon={<Star className="size-3.5" aria-hidden="true" />}
                      >
                        Make default
                      </Button>
                    ) : null}
                    <Button
                      variant="text"
                      size="sm"
                      onClick={() => void remove(address)}
                      leftIcon={<Trash2 className="size-3.5" aria-hidden="true" />}
                    >
                      Delete
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<MapPin className="size-5" aria-hidden="true" />}
          title="No saved addresses"
          description="Add a delivery address. It is used at checkout and can be changed at any time."
          action={<Button onClick={openCreate}>Add address</Button>}
        />
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit address" : "New address"}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="address-form" loading={saving} loadingText="Saving">
              Save address
            </Button>
          </>
        }
      >
        <form id="address-form" onSubmit={save} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Label"
              name="label"
              optional
              placeholder="Home, work"
              value={form.label}
              onChange={(event) => setForm({ ...form, label: event.target.value })}
            />
            <Input
              label="Recipient name"
              name="recipient"
              value={form.recipient}
              onChange={(event) => setForm({ ...form, recipient: event.target.value })}
              error={errors.recipient}
              required
            />
          </div>
          <Input
            label="Phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            error={errors.phone}
            required
          />
          <Input
            label="Address line 1"
            name="line1"
            value={form.line1}
            onChange={(event) => setForm({ ...form, line1: event.target.value })}
            error={errors.line1}
            required
          />
          <Input
            label="Address line 2"
            name="line2"
            optional
            value={form.line2}
            onChange={(event) => setForm({ ...form, line2: event.target.value })}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="City"
              name="city"
              value={form.city}
              onChange={(event) => setForm({ ...form, city: event.target.value })}
              error={errors.city}
              required
            />
            <Input
              label="County or state"
              name="region"
              optional
              value={form.region}
              onChange={(event) => setForm({ ...form, region: event.target.value })}
            />
            <Input
              label="Postal code"
              name="postalCode"
              value={form.postalCode}
              onChange={(event) => setForm({ ...form, postalCode: event.target.value })}
              error={errors.postalCode}
              required
            />
          </div>
          <Input
            label="Country"
            name="country"
            value={form.country}
            onChange={(event) => setForm({ ...form, country: event.target.value })}
            error={errors.country}
            required
          />
        </form>
      </Modal>
    </div>
  );
}
