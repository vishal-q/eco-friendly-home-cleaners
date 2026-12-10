import {
  Boxes,
  ClipboardList,
  FileText,
  Headphones,
  LayoutDashboard,
  Package,
  Plug,
  QrCode,
  ScrollText,
  ShieldCheck,
  Store,
  TrendingDown,
  Users,
  type LucideIcon,
} from "lucide-react";

export type StaffNavItem = { href: string; label: string; icon: LucideIcon };
export type StaffNavGroup = { title: string; items: StaffNavItem[] };
export type StaffArea = "admin" | "support" | "content" | "qa";

/**
 * Navigation per staff area. In Phase 3 every area is open for visual review.
 * Phase 5 filters these items by the signed-in role on the server.
 */
export const staffAreas: Record<StaffArea, { role: string; nav: StaffNavGroup[] }> = {
  admin: {
    role: "Administrator",
    nav: [
      {
        title: "Overview",
        items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
      },
      {
        title: "Operations",
        items: [
          { href: "/admin/users", label: "Users and roles", icon: Users },
          { href: "/admin/store", label: "Store settings", icon: Store },
          { href: "/admin/integrations", label: "Integrations", icon: Plug },
          { href: "/admin/analytics", label: "Analytics", icon: TrendingDown },
        ],
      },
      {
        title: "Other teams",
        items: [
          { href: "/support-desk", label: "Support desk", icon: Headphones },
          { href: "/content-studio", label: "Content studio", icon: FileText },
          { href: "/qa", label: "QA and regulatory", icon: ShieldCheck },
        ],
      },
      {
        title: "Compliance",
        items: [{ href: "/admin/audit", label: "Audit log", icon: ScrollText }],
      },
    ],
  },
  support: {
    role: "Support Agent",
    nav: [
      {
        title: "Queue",
        items: [
          { href: "/support-desk", label: "Dashboard", icon: LayoutDashboard },
          { href: "/support-desk/tickets", label: "Tickets", icon: Headphones },
        ],
      },
      {
        title: "Reference",
        items: [
          { href: "/account/orders", label: "Order lookup", icon: Package },
          { href: "/content-studio/content", label: "Approved content", icon: FileText },
        ],
      },
    ],
  },
  content: {
    role: "Product and Content Manager",
    nav: [
      {
        title: "Manage",
        items: [
          { href: "/content-studio", label: "Dashboard", icon: LayoutDashboard },
          { href: "/content-studio/products", label: "Products", icon: Boxes },
          { href: "/content-studio/qr", label: "QR codes", icon: QrCode },
          { href: "/content-studio/feedback", label: "Feedback", icon: FileText },
          { href: "/content-studio/content", label: "Pages and FAQs", icon: FileText },
        ],
      },
      {
        title: "Reference",
        items: [{ href: "/qa", label: "QA status", icon: ShieldCheck }],
      },
    ],
  },
  qa: {
    role: "QA and Regulatory",
    nav: [
      {
        title: "Review",
        items: [
          { href: "/qa", label: "Dashboard", icon: LayoutDashboard },
          { href: "/qa/batches", label: "Batches and instructions", icon: ClipboardList },
          { href: "/qa/complaints", label: "Complaint trends", icon: TrendingDown },
        ],
      },
      {
        title: "Read only",
        items: [{ href: "/admin/audit", label: "Audit log", icon: ScrollText }],
      },
    ],
  },
};
