import type { MetadataRoute } from "next";
import { listEvents } from "@/lib/db/events";
import { routing } from "@/i18n/routing";
import { pageUrl, localizedPath as localized, type RoutePath as Path } from "@/lib/seo";

// Events kommen aus der Datenbank — die Build-DB kennt nur Seed-Daten.
export const dynamic = "force-dynamic";


function entry(path: Path, opts: Partial<MetadataRoute.Sitemap[number]> = {}) {
  return {
    url: pageUrl(localized(path, "de"), "de"),
    alternates: {
      languages: Object.fromEntries(routing.locales.map((l) => [l, pageUrl(localized(path, l), l)])),
    },
    ...opts,
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    entry("/", { changeFrequency: "weekly", priority: 1 }),
    entry("/events", { changeFrequency: "daily", priority: 0.9 }),
    entry("/tickets", { changeFrequency: "weekly", priority: 0.8 }),
    entry("/sets", { changeFrequency: "weekly", priority: 0.6 }),
    entry("/ueber-uns", { priority: 0.5 }),
    entry("/galerie", { priority: 0.5 }),
    entry("/kontakt", { priority: 0.4 }),
    entry("/impressum", { priority: 0.1 }),
    entry("/datenschutz", { priority: 0.1 }),
    entry("/agb", { priority: 0.1 }),
  ];

  const events = listEvents({ onlyPublished: true }).map((ev) => ({
    url: pageUrl(`/events/${ev.slug}`, "de"),
    lastModified: new Date(ev.updated_at),
    alternates: {
      languages: {
        de: pageUrl(`/events/${ev.slug}`, "de"),
        en: pageUrl(`/events/${ev.slug}`, "en"),
      },
    },
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...pages, ...events];
}
