import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { EventRecord } from "@/lib/db/events";
import { seriesLabel, ticketStatusLabel } from "@/lib/labels";
import { formatEventDateShort, isPast } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { getUploadSize } from "@/lib/image-size";

/** Ab diesem Seitenverhältnis (Breite/Höhe) gilt ein Flyer als Querformat. */
const LANDSCAPE_FROM = 1.15;

const STATUS_TONE: Record<string, string> = {
  on_sale: "bg-acid text-ink",
  free: "bg-mint text-ink",
  sold_out: "bg-cream/15 text-cream/70",
  soon: "bg-cream/15 text-cream/70",
};

export default async function EventCard({
  event,
  locale,
  wideFrom = "sm",
}: {
  event: EventRecord;
  locale: string;
  /**
   * Ab welcher Breite eine Querformat-Karte zwei Spalten belegt. Die
   * Startseite zeigt nur eine Reihe; dort ab "lg", damit auf dem Tablet
   * (zwei Spalten) keine Lücke neben einem Hochformat-Flyer bleibt.
   */
  wideFrom?: "sm" | "lg";
}) {
  const past = isPast(event.starts_at);
  const external = !event.cover_image?.startsWith("/");

  // Querformat bekommt eine doppelt breite Karte im eigenen Seitenverhältnis:
  // Ein 16:9-Flyer über zwei Spalten ist fast so hoch wie ein 4:5-Flyer in
  // einer — die Reihe bleibt ruhig, und nichts schrumpft auf Briefmarkengröße.
  // Das Verhältnis wird auf 1,25–2,1 begrenzt; der Rest füllt der Weichzeichner.
  const size = await getUploadSize(event.cover_image);
  const ratio = size ? size.width / size.height : null;
  const landscape = ratio !== null && ratio >= LANDSCAPE_FROM;
  const boxRatio = landscape ? Math.min(2.1, Math.max(1.25, ratio)) : 4 / 5;

  return (
    <Link
      href={{ pathname: "/events/[slug]", params: { slug: event.slug } }}
      className={cn(
        "group relative flex flex-col border border-line bg-surface transition-[transform,box-shadow,border-color] duration-150 hover:-translate-x-1 hover:-translate-y-1 hover:border-acid hover:shadow-[var(--shadow-hard-acid)]",
        landscape && (wideFrom === "lg" ? "lg:col-span-2" : "sm:col-span-2"),
      )}
    >
      {/* Kopfzeile */}
      <div className="label-mono flex items-center justify-between gap-3 border-b border-line px-3 py-2.5">
        <span className="font-bold text-cream">{formatEventDateShort(event.starts_at, locale)}</span>
        <span className="truncate text-cream/70">{seriesLabel(event.series, locale)}</span>
      </div>

      {/* Flyer nie beschnitten (object-contain): Hochformat in 4:5, Querformat
          im eigenen Verhältnis. Freie Ränder füllt eine weichgezeichnete
          Mini-Kopie — 64 px reichen dafür. */}
      {/* flex-1: Steht die Karte neben einer höheren (z. B. Querformat neben
          Hochformat auf dem Tablet), wächst die Bildfläche mit, statt unter
          dem Text eine leere Fläche zu lassen. */}
      <div className="relative w-full flex-1 overflow-hidden bg-base" style={{ aspectRatio: boxRatio }}>
        {event.cover_image ? (
          <>
            <Image
              src={event.cover_image}
              alt=""
              aria-hidden
              fill
              sizes="64px"
              unoptimized={external}
              className="scale-125 object-cover opacity-60 blur-2xl"
            />
            <Image
              src={event.cover_image}
              alt={event.title}
              fill
              sizes={
                landscape
                  ? "(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 66vw"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              unoptimized={external}
              className={cn(
                "object-contain transition-transform duration-500 group-hover:scale-[1.03]",
                past && "grayscale-[0.5]",
              )}
            />
          </>
        ) : (
          <div className="absolute inset-0 bg-grid">
            <span className="font-display absolute inset-0 flex items-center justify-center text-5xl text-cream/10">
              VAYVE
            </span>
          </div>
        )}

        {!past && (
          <span
            className={cn(
              "label-mono absolute right-0 top-0 px-2.5 py-1.5 font-bold",
              STATUS_TONE[event.ticket_status] ?? STATUS_TONE.soon,
            )}
          >
            {ticketStatusLabel(event.ticket_status, locale)}
          </span>
        )}
      </div>

      {/* Inhalt unter dem Flyer — überdeckt keine Flyer-Texte */}
      <div className="flex flex-col border-t border-line p-4">
        <h3 className="font-display text-2xl leading-[0.95] text-cream break-words">{event.title}</h3>
        {(event.location_name || event.city) && (
          <p className="label-mono mt-3 text-cream/70">
            {[event.location_name, event.city].filter(Boolean).join(" / ")}
          </p>
        )}
        <span className="label-mono mt-auto pt-5 text-cream/70 transition-colors group-hover:text-acid">
          → Details
        </span>
      </div>
    </Link>
  );
}
