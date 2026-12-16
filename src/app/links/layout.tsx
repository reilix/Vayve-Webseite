import type { Metadata, Viewport } from "next";
import { fontClasses } from "@/lib/fonts";
import { OG_IMAGE } from "@/lib/seo";

/**
 * „Link in Bio“ (vayve.de/links) — bewusst außerhalb von [locale]: ohne
 * Website-Menü und Footer, auf eine Spalte fürs Handy reduziert. Die
 * Middleware lässt /links an next-intl vorbei.
 */
export const metadata: Metadata = {
  title: "VAYVE — Links",
  description: "Nächstes Event, Tickets und die neuesten Live-Sets von VAYVE.",
  alternates: { canonical: "https://vayve.de/links" },
  openGraph: {
    title: "VAYVE — Links",
    description: "Nächstes Event, Tickets und die neuesten Live-Sets von VAYVE.",
    url: "https://vayve.de/links",
    siteName: "VAYVE",
    type: "website",
    locale: "de_DE",
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = { themeColor: "#08070b" };

export default function LinksLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${fontClasses} h-full`}>
      <body className="min-h-full bg-background antialiased">{children}</body>
    </html>
  );
}
