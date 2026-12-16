import type { EventRecord } from "@/lib/db/events";
import type { Metadata } from "next";
import { siteConfig } from "@/lib/constants";
import { routing } from "@/i18n/routing";

export const SITE_URL = siteConfig.url;

/** Absolute URL einer Seite; DE ohne Präfix, EN unter /en (localePrefix "as-needed"). */
export function pageUrl(path: string, locale: string): string {
  const clean = path === "/" ? "" : path;
  return locale === "de" ? `${SITE_URL}${clean || "/"}` : `${SITE_URL}/${locale}${clean}`;
}

export function absoluteUrl(src: string): string {
  return src.startsWith("http") ? src : `${SITE_URL}${src}`;
}

/**
 * Flyer für Link-Vorschauen: hochgeladene Bilder über die Bildoptimierung
 * auf 1080 px verkleinert — Druckdateien mit mehreren MB zeigen WhatsApp
 * und Co. sonst oft gar nicht an. Ohne WebP im Accept-Header (Crawler)
 * liefert Next das Ursprungsformat.
 */
export function shareImageUrl(src: string): string {
  if (!src.startsWith("/uploads/")) return absoluteUrl(src);
  return `${SITE_URL}/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`;
}

/** Fließtext aus der Beschreibung — sie darf im Admin eingebettetes HTML enthalten. */
function plainText(html: string | null): string | undefined {
  if (!html) return undefined;
  const text = html
    .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.slice(0, 500) : undefined;
}

const AVAILABILITY: Record<string, string> = {
  on_sale: "https://schema.org/InStock",
  sold_out: "https://schema.org/SoldOut",
  free: "https://schema.org/InStock",
  soon: "https://schema.org/PreOrder",
};

/**
 * schema.org/MusicEvent — damit Google Events mit Datum und Ort direkt in
 * der Suche zeigen kann. Nur Felder, die tatsächlich gepflegt sind; Preise
 * stehen als Freitext in price_info und werden deshalb nicht als Zahl geraten.
 */
export function eventJsonLd(ev: EventRecord, locale: string) {
  const url = pageUrl(`/events/${ev.slug}`, locale);
  const description =
    plainText(locale === "en" ? ev.description_en || ev.description_de : ev.description_de || ev.description_en);
  const performers = (ev.lineup ?? "")
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => ({ "@type": "Person", name }));

  return {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: ev.title,
    url,
    startDate: ev.starts_at,
    ...(ev.ends_at ? { endDate: ev.ends_at } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: ev.location_name,
      address: {
        "@type": "PostalAddress",
        ...(ev.location_address ? { streetAddress: ev.location_address } : {}),
        addressLocality: ev.city,
        addressCountry: "DE",
      },
    },
    ...(ev.cover_image ? { image: [absoluteUrl(ev.cover_image)] } : {}),
    ...(description ? { description } : {}),
    ...(performers.length ? { performer: performers } : {}),
    organizer: { "@type": "Organization", name: siteConfig.name, url: SITE_URL },
    ...(ev.ticket_status !== "soon" || ev.ticket_url
      ? {
          offers: {
            "@type": "Offer",
            url: ev.ticket_url ? url + "#tickets" : url,
            availability: AVAILABILITY[ev.ticket_status] ?? AVAILABILITY.soon,
            ...(ev.ticket_status === "free" ? { price: 0, priceCurrency: "EUR" } : {}),
          },
        }
      : {}),
  };
}

/** JSON für ein <script type="application/ld+json">; "<" entwertet, damit kein Titel das Script beendet. */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Vorschaubild für geteilte Links (public/og.jpg, 1200 × 630). */
export const OG_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: "VAYVE — Good Vibe Raves in Hamburg: Gute Musik. Gute Leute. Gute Vibes.",
};

export type RoutePath = keyof typeof routing.pathnames;

/** Pfad je Sprache, z. B. /ueber-uns ↔ /about. */
export function localizedPath(path: RoutePath, locale: string): string {
  const entry = routing.pathnames[path];
  return typeof entry === "string" ? entry : entry[locale as "de" | "en"];
}

/**
 * Metadaten einer Inhaltsseite: Titel, Beschreibung, Canonical, hreflang und
 * Vorschau für geteilte Links. Ein eigener openGraph-Block ersetzt den des
 * Root-Layouts vollständig — deshalb steht das Bild hier noch einmal.
 */
export function pageMetadata(opts: {
  path: RoutePath;
  locale: string;
  title: string;
  description: string;
}): Metadata {
  const { path, locale, title, description } = opts;
  const url = pageUrl(localizedPath(path, locale), locale);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, pageUrl(localizedPath(path, l), l)]),
      ),
    },
    openGraph: {
      title: `${title} | VAYVE`,
      description,
      url,
      siteName: "VAYVE",
      type: "website",
      locale: locale === "en" ? "en_GB" : "de_DE",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: `${title} | VAYVE`, description, images: [OG_IMAGE.url] },
  };
}
