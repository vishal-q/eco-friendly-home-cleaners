import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: {
    default: "Renvyora — refillable cleaning, made simple",
    template: "%s · Renvyora",
  },
  description:
    "Refillable glass spray bottles with dissolvable cleaning pods. Fill with water, add a pod, follow the approved instructions.",
  applicationName: "Renvyora",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0f2e20",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-dvh flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
