import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";

export const metadata: Metadata = { title: "Pages and FAQs" };

const pages = [
  { label: "Home", route: "/", state: "Static placeholder" },
  { label: "How it works", route: "/how-it-works", state: "Static placeholder" },
  { label: "Ingredients and safety", route: "/ingredients-and-safety", state: "Draft, needs QA" },
  { label: "Sustainability evidence", route: "/sustainability", state: "Draft, needs evidence" },
  { label: "FAQs", route: "/faqs", state: "Draft" },
  { label: "Privacy policy", route: "/legal/privacy", state: "Draft, legal review" },
  { label: "Terms of sale", route: "/legal/terms", state: "Draft, legal review" },
  { label: "Accessibility statement", route: "/legal/accessibility", state: "Draft" },
  { label: "Shipping and returns", route: "/legal/shipping-returns", state: "Draft, legal review" },
];

export default function ContentPagesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Content"
        title="Pages and FAQs"
        description="Every editable page, its route and its approval state."
      />

      <Alert tone="note" title="Content is static in this build">
        Pages are files, not database records. The editor arrives with the content
        API in a later phase. This view is an accurate inventory of what exists.
      </Alert>

      <Card>
        <CardHeader title="Page inventory" description={`${pages.length} routes`} />
        <CardBody className="p-0">
          <Table caption="Page inventory" minWidth="38rem">
            <thead>
              <tr>
                <Th>Page</Th>
                <Th>Route</Th>
                <Th>State</Th>
                <Th align="right">View</Th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page.route}>
                  <Td className="font-medium text-ink-900">{page.label}</Td>
                  <Td className="font-mono text-xs text-ink-500">{page.route}</Td>
                  <Td>
                    <Badge
                      tone={
                        page.state.includes("legal") || page.state.includes("QA")
                          ? "warning"
                          : "sand"
                      }
                    >
                      {page.state}
                    </Badge>
                  </Td>
                  <Td align="right">
                    <Link
                      href={page.route}
                      className="text-xs font-medium text-forest-800 underline decoration-forest-200 underline-offset-4 hover:decoration-forest-700"
                    >
                      Open
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Editor rules" />
        <CardBody className="space-y-2 text-sm text-ink-600">
          {[
            "A page change is saved as a draft and published by a second action.",
            "Safety and ingredient text cannot be published without QA sign-off.",
            "Every publish action writes an audit entry with the previous version.",
          ].map((item) => (
            <p
              key={item}
              className="rounded-md border border-sand-200 bg-sand-50/60 px-3 py-2"
            >
              {item}
            </p>
          ))}
        </CardBody>
      </Card>
    </div>
  );
}
