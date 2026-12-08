import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// Headlines: Fraunces at a light-regular weight only, so every heading stays elegant.
const heading = Fraunces({ variable: "--font-heading", subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"] });
const body = Figtree({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${site.name}: ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
};

export const viewport: Viewport = { themeColor: "#FFFFFF" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
