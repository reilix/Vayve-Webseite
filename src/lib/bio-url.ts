/**
 * Prüft einen Link für die „Link in Bio“-Seite. Erlaubt sind interne Pfade
 * (/tickets), http(s)-Adressen und mailto:. Alles andere — vor allem
 * javascript: — wird abgewiesen, sonst liefe beim Klick fremder Code.
 * „vayve.de/…“ ohne Schema wird zu https ergänzt. Gibt null bei ungültig.
 */
export function normalizeBioUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(v)) return v;
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(candidate);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Externer Link? (öffnet in neuem Tab) */
export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) && !/^https?:\/\/(www\.)?vayve\.de(\/|$)/i.test(url);
}
