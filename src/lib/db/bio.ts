import { randomUUID } from "node:crypto";
import { db } from "./index";

/**
 * „Link in Bio“ (vayve.de/links): eigene Buttons und Einstellungen.
 * Nächstes Event und Sets kommen automatisch aus Events-Tabelle bzw. YouTube.
 */

export interface BioLink {
  id: string;
  label: string;
  url: string;
  highlight: number;
  active: number;
  position: number;
  created_at: string;
}

export interface BioSettings {
  /** Kurzer Text unter dem Logo */
  intro: string;
  /** Wie viele kommende Events (0 = Bereich aus) */
  eventCount: number;
  /** Wie viele YouTube-Sets (0 = Bereich aus) */
  setCount: number;
}

export const BIO_DEFAULTS: BioSettings = {
  intro: "Good Vibe Raves aus Hamburg — Hard Groove, Hard House, Trance.",
  eventCount: 3,
  setCount: 3,
};

export const BIO_LIMITS = { events: 6, sets: 6 } as const;

const DEFAULT_LINKS: Array<Pick<BioLink, "label" | "url" | "highlight">> = [
  { label: "Tickets", url: "/tickets", highlight: 1 },
  { label: "Alle Events", url: "/events", highlight: 0 },
  { label: "Live-Sets auf YouTube", url: "https://www.youtube.com/@vayve.germany", highlight: 0 },
  { label: "Booking & Kontakt", url: "/kontakt", highlight: 0 },
];

function getMeta(key: string): string | null {
  const row = db.prepare("SELECT value FROM meta WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

function setMeta(key: string, value: string): void {
  db.prepare(
    "INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  ).run(key, value);
}

/** Einmalig Standard-Buttons anlegen. Danach nie wieder — auch nicht, wenn alle gelöscht wurden. */
function seedOnce(): void {
  if (getMeta("bio_seeded")) return;
  const now = new Date().toISOString();
  const insert = db.prepare(
    "INSERT INTO bio_links (id, label, url, highlight, active, position, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)",
  );
  DEFAULT_LINKS.forEach((l, i) => insert.run(randomUUID(), l.label, l.url, l.highlight, i, now));
  setMeta("bio_seeded", now);
}

export function listBioLinks(opts: { onlyActive?: boolean } = {}): BioLink[] {
  seedOnce();
  const where = opts.onlyActive ? "WHERE active = 1" : "";
  const rows = db
    .prepare(`SELECT * FROM bio_links ${where} ORDER BY position ASC, created_at ASC`)
    .all() as unknown as BioLink[];
  // node:sqlite liefert Objekte ohne Prototyp; Client-Komponenten nehmen nur einfache Objekte.
  return rows.map((r) => ({ ...r }));
}

export function createBioLink(input: { label: string; url: string; highlight: boolean }): void {
  const max = db.prepare("SELECT COALESCE(MAX(position), -1) AS m FROM bio_links").get() as { m: number };
  db.prepare(
    "INSERT INTO bio_links (id, label, url, highlight, active, position, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)",
  ).run(randomUUID(), input.label, input.url, input.highlight ? 1 : 0, max.m + 1, new Date().toISOString());
}

export function updateBioLink(
  id: string,
  input: { label: string; url: string; highlight: boolean; active: boolean },
): void {
  db.prepare("UPDATE bio_links SET label = ?, url = ?, highlight = ?, active = ? WHERE id = ?").run(
    input.label,
    input.url,
    input.highlight ? 1 : 0,
    input.active ? 1 : 0,
    id,
  );
}

export function deleteBioLink(id: string): void {
  db.prepare("DELETE FROM bio_links WHERE id = ?").run(id);
}

/** Verschiebt einen Button um eine Stelle nach oben oder unten. */
export function moveBioLink(id: string, direction: "up" | "down"): void {
  const links = listBioLinks();
  const i = links.findIndex((l) => l.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= links.length) return;
  [links[i], links[j]] = [links[j], links[i]];
  const update = db.prepare("UPDATE bio_links SET position = ? WHERE id = ?");
  links.forEach((l, pos) => update.run(pos, l.id));
}

function clampInt(v: string | null, fallback: number, max: number): number {
  const n = v === null ? NaN : Number.parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : fallback;
}

export function getBioSettings(): BioSettings {
  return {
    intro: getMeta("bio_intro") ?? BIO_DEFAULTS.intro,
    eventCount: clampInt(getMeta("bio_event_count"), BIO_DEFAULTS.eventCount, BIO_LIMITS.events),
    setCount: clampInt(getMeta("bio_set_count"), BIO_DEFAULTS.setCount, BIO_LIMITS.sets),
  };
}

export function saveBioSettings(s: BioSettings): void {
  setMeta("bio_intro", s.intro);
  setMeta("bio_event_count", String(Math.min(BIO_LIMITS.events, Math.max(0, s.eventCount))));
  setMeta("bio_set_count", String(Math.min(BIO_LIMITS.sets, Math.max(0, s.setCount))));
}
