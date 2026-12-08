import type { Metadata, Viewport } from "next";
import { Figtree, Source_Serif_4 } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// Headlines: Source Serif 4 at display size, semibold: classic and steady, never fragile.
// Text, small headings and buttons: Figtree, a warm, highly legible sans.
const heading = Source_Serif_4({ variable: "--font-heading", subsets: ["latin"], axes: ["opsz"] });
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
