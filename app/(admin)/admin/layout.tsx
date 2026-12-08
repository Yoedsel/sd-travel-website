import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "CMS", template: "%s | SD Travels CMS" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-svh bg-ivory">{children}</div>;
}
