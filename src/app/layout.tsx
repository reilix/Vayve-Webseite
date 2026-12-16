import type { Metadata } from "next";
import "./globals.css";
import { OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL("https://vayve.de"),
  title: {
    default: "VAYVE — Good Vibe Raves",
    template: "%s | VAYVE",
  },
  description:
    "VAYVE — Good Vibe Raves. Elektronische Musik, beste Stimmung, gute Leute. Open Airs, Raves und mehr.",
  keywords: [
    "VAYVE",
    "Good Vibe Raves",
    "Rave",
    "Open Air",
    "elektronische Musik",
    "Vayve:Air",
    "Vayve:Run",
  ],
  openGraph: {
    title: "VAYVE — Good Vibe Raves",
    description: "Elektronische Musik, beste Stimmung, gute Leute.",
    url: "https://vayve.de",
    siteName: "VAYVE",
    type: "website",
    locale: "de_DE",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

/**
 * Das <html>-Tag steht in den Layouts darunter ([locale], admin) bzw. in
 * not-found.tsx — nur dort ist die Sprache bekannt. Sie hier über headers()
 * zu lesen, machte jede Seite dynamisch und hebelte den SiteGround-Cache aus.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
