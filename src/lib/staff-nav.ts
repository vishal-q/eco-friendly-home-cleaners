import {
  Boxes,
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Headphones,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  LineChart,
  Mail,
  MessageSquareQuote,
  Package,
  Plug,
  QrCode,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tags,
  TrendingDown,
  Users,
  type LucideIcon,
} from "lucide-react";

export type StaffNavItem = { href: string; label: string; icon: LucideIcon };
export type StaffNavGroup = { title: string; items: StaffNavItem[] };
export type StaffArea = "admin" | "support" | "content" | "qa" | "cms";

export const cmsNav: StaffNavGroup[] = [
  {
    title: "Website CMS",
    items: [
      { href: "/admin/cms", label: "CMS overview", icon: LayoutDashboard },
      { href: "/admin/cms/pages/home", label: "Homepage", icon: Home },
      { href: "/admin/cms/pages/about", label: "About us", icon: Info },
      { href: "/admin/cms/services", label: "Services and products", icon: Sparkles },
      { href: "/admin/cms/blog", label: "Blog", icon: FileText },
      { href: "/admin/cms/careers", label: "Careers and applications", icon: Briefcase },
      { href: "/admin/cms/enquiries", label: "Contact and enquiries", icon: Mail },
      { href: "/admin/cms/clients", label: "Clients and partners", icon: Building2 },
      { href: "/admin/cms/testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { href: "/admin/cms/faqs", label: "FAQs", icon: HelpCircle },
      { href: "/admin/cms/legal", label: "Privacy and terms", icon: ScrollText },
      { href: "/admin/cms/media", label: "Media library", icon: ImageIcon },
    ],
  },
];

export const staffAreas: Record<StaffArea, { role: string; nav: StaffNavGroup[] }> = {
  admin: {
    role: "Administrator",
    nav: [
      {
        title: "Overview",
        items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
      },
      {
        title: "Website CMS",
        items: [
          { href: "/admin/cms", label: "CMS overview", icon: LayoutDashboard },
          { href: "/admin/cms/pages/home", label: "Homepage", icon: Home },
          { href: "/admin/cms/pages/about", label: "About us", icon: Info },
          { href: "/admin/cms/services", label: "Services and products", icon: Sparkles },
          { href: "/admin/cms/blog", label: "Blog", icon: FileText },
          { href: "/admin/cms/careers", label: "Careers and applications", icon: Briefcase },
          { href: "/admin/cms/enquiries", label: "Contact and enquiries", icon: Mail },
          { href: "/admin/cms/clients", label: "Clients and partners", icon: Building2 },
          { href: "/admin/cms/testimonials", label: "Testimonials", icon: MessageSquareQuote },
          { href: "/admin/cms/faqs", label: "FAQs", icon: HelpCircle },
          { href: "/admin/cms/legal", label: "Privacy and terms", icon: ScrollText },
          { href: "/admin/cms/media", label: "Media library", icon: ImageIcon },
        ],
      },
      {
        title: "Commerce",
        items: [
          { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
          { href: "/admin/customers", label: "Customers", icon: Users },
          { href: "/admin/inventory", label: "Inventory", icon: Package },
        ],
      },
      {
        title: "Catalogue",
        items: [
          { href: "/admin/products", label: "Products", icon: Boxes },
          { href: "/admin/categories", label: "Categories", icon: Tags },
        ],
      },
      {
        title: "Administration",
        items: [
          { href: "/admin/users", label: "Users and roles", icon: Users },
          { href: "/admin/store", label: "Settings", icon: Store },
          { href: "/admin/integrations", label: "Integrations", icon: Plug },
          { href: "/admin/analytics", label: "Analytics", icon: LineChart },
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
  cms: {
    role: "Website CMS team",
    nav: cmsNav,
  },
  support: {
    role: "Support Agent",
    nav: [
      {
        title: "Queue",
        items: [
          { href: "/support-desk", label: "Dashboard", icon: LayoutDashboard },
          { href: "/support-desk/tickets", label: "Tickets", icon: Headphones },
          { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
          { href: "/admin/customers", label: "Customers", icon: Users },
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
          { href: "/admin/cms", label: "Website CMS", icon: LayoutDashboard },
          { href: "/content-studio/products", label: "Products", icon: Boxes },
          { href: "/content-studio/qr", label: "QR codes", icon: QrCode },
          { href: "/content-studio/feedback", label: "Feedback", icon: FileText },
          { href: "/content-studio/content", label: "Pages and FAQs", icon: FileText },
        ],
      },
      {
        title: "Reference",
        items: [
          { href: "/admin/inventory", label: "Inventory", icon: Package },
          { href: "/qa", label: "QA status", icon: ShieldCheck },
        ],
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
