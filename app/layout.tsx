import type { Metadata, Viewport } from "next";
import { Jost, Libre_Caslon_Display } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// Headlines: a high-contrast Caslon for a classic, trustworthy voice.
// Text and small headings: Jost, a clean geometric sans that stays legible on small phones.
const heading = Libre_Caslon_Display({ variable: "--font-heading", subsets: ["latin"], weight: "400" });
const body = Jost({ variable: "--font-body", subsets: ["latin"] });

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
