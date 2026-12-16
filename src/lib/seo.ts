import type { EventRecord } from "@/lib/db/events";
import { siteConfig } from "@/lib/constants";

export const SITE_URL = siteConfig.url;

/** Absolute URL einer Seite; DE ohne Präfix, EN unter /en (localePrefix "as-needed"). */
export function pageUrl(path: string, locale: string): string {
  const clean = path === "/" ? "" : path;
  return locale === "de" ? `${SITE_URL}${clean || "/"}` : `${SITE_URL}/${locale}${clean}`;
}

export function absoluteUrl(src: string): string {
  return src.startsWith("http") ? src : `${SITE_URL}${src}`;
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
