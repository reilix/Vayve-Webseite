import Image from "next/image";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import InstagramIcon from "@/components/brand/InstagramIcon";
import YouTubeIcon from "@/components/brand/YouTubeIcon";
import { listUpcoming, type EventRecord } from "@/lib/db/events";
import { getBioSettings, listBioLinks } from "@/lib/db/bio";
import { getLatestSets, thumbUrl } from "@/lib/youtube";
import { getUploadSize } from "@/lib/image-size";
import { formatEventDate, formatEventDateShort, formatEventTime } from "@/lib/datetime";
import { ticketStatusLabel } from "@/lib/labels";
import { isExternalUrl } from "@/lib/bio-url";
import { siteConfig } from "@/lib/constants";
import { cn } from "@/lib/utils";

// Aus der Datenbank: beim ersten Aufruf rendern, dann 5 Minuten cachen.
// Änderungen im Admin (Events oder Links) leeren den Cache sofort.
export const revalidate = 300;

function eventHref(ev: EventRecord): string {
  return `/events/${ev.slug}`;
}

/** Externe Links im neuen Tab — Instagram öffnet die Seite im eigenen Browser. */
function linkProps(url: string) {
  return isExternalUrl(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

function Label({ children }: { children: React.ReactNode }) {
  return <h2 className="label-mono mb-3 text-acid">{children}</h2>;
}

async function NextEvent({ ev }: { ev: EventRecord }) {
  const size = await getUploadSize(ev.cover_image);
  const onSale = ev.ticket_status === "on_sale" && !!ev.ticket_url;

  return (
    <article className="border border-line bg-surface">
      <a href={eventHref(ev)} className="block">
        {ev.cover_image && (
          <div
            className="relative w-full overflow-hidden border-b border-line bg-base"
            style={{ aspectRatio: size ? Math.max(0.8, Math.min(2.1, size.width / size.height)) : 0.8 }}
          >
            <Image
              src={ev.cover_image}
              alt={ev.title}
              fill
              priority
              sizes="(max-width: 480px) 100vw, 448px"
              unoptimized={!ev.cover_image.startsWith("/")}
              className="object-contain"
            />
          </div>
        )}
        <div className="p-4">
          <p className="label-mono font-bold text-cream">
            {formatEventDate(ev.starts_at)} · {formatEventTime(ev.starts_at)}
          </p>
          <h3 className="mt-2 font-display text-3xl leading-[0.92] text-cream break-words text-balance">
            {ev.title}
          </h3>
          <p className="label-mono mt-2 text-cream/70">
            {[ev.location_name, ev.city].filter(Boolean).join(" / ")}
          </p>
        </div>
      </a>
      <div className="grid grid-cols-2 gap-2 border-t border-line p-4">
        {onSale ? (
          <a href={`${eventHref(ev)}#tickets`} className="btn-hard btn-acid">
            Tickets →
          </a>
        ) : (
          <span
            className={cn(
              "btn-hard justify-center text-center",
              ev.ticket_status === "free" ? "border-mint bg-mint text-ink" : "border-line text-cream/75",
            )}
          >
            {ticketStatusLabel(ev.ticket_status)}
          </span>
        )}
        <a href={eventHref(ev)} className="btn-hard btn-ghost">
          Details
        </a>
      </div>
    </article>
  );
}

export default async function LinksPage() {
  const settings = getBioSettings();
  const links = listBioLinks({ onlyActive: true });
  const events = settings.eventCount > 0 ? listUpcoming(settings.eventCount) : [];
  const sets = settings.setCount > 0 ? await getLatestSets(settings.setCount) : [];
  const [next, ...more] = events;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-grid [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[-12rem] h-[28rem] w-[40rem] -translate-x-1/2 rounded-full bg-violet/40 blur-[120px]" />

      <main className="relative mx-auto flex max-w-md flex-col gap-10 px-4 pt-10 pb-12">
        {/* Kopf */}
        <header className="text-center">
          <Link href="/" aria-label="VAYVE — zur Website" className="inline-block">
            <Logo className="mx-auto h-16" />
          </Link>
          {settings.intro && (
            <p className="mx-auto mt-4 max-w-xs text-pretty text-cream/80">{settings.intro}</p>
          )}
        </header>

        {/* Nächstes Event */}
        {next && (
          <section>
            <Label>Nächstes Event</Label>
            <NextEvent ev={next} />
          </section>
        )}

        {/* Weitere Events */}
        {more.length > 0 && (
          <section>
            <Label>Danach</Label>
            <ul className="divide-y divide-line border border-line bg-surface">
              {more.map((ev) => (
                <li key={ev.id}>
                  <a
                    href={eventHref(ev)}
                    className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-2"
                  >
                    <span className="label-mono w-16 shrink-0 font-bold text-cream">
                      {formatEventDateShort(ev.starts_at)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-cream">{ev.title}</span>
                      <span className="label-mono block truncate text-cream/65">{ev.city}</span>
                    </span>
                    <span aria-hidden className="text-acid">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Eigene Buttons aus dem Admin */}
        {links.length > 0 && (
          <nav aria-label="Links" className="flex flex-col gap-3">
            {links.map((l) => (
              <a
                key={l.id}
                href={l.url}
                {...linkProps(l.url)}
                className={cn("btn-hard w-full !py-4", l.highlight ? "btn-acid" : "btn-ghost")}
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}

        {/* Neueste Sets */}
        {sets.length > 0 && (
          <section>
            <Label>Neueste Live-Sets</Label>
            <ul className="flex flex-col gap-3">
              {sets.map((s) => (
                <li key={s.id}>
                  <a
                    href={`https://www.youtube.com/watch?v=${s.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 border border-line bg-surface p-2 pr-4 transition-colors hover:border-acid"
                  >
                    <span className="relative aspect-video w-28 shrink-0 overflow-hidden bg-base">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumbUrl(s.id)} alt="" loading="lazy" className="size-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-background/30 text-cream opacity-90 transition-opacity group-hover:opacity-100">
                        ▶
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-bold text-cream">{s.title}</span>
                      <span className="label-mono mt-1 block text-cream/65">
                        {formatEventDateShort(s.published)}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Social + Pflichtangaben */}
        <footer className="flex flex-col items-center gap-6 pt-2">
          <div className="flex gap-3">
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex size-12 items-center justify-center border border-line text-cream transition-colors hover:border-acid hover:text-acid"
            >
              <InstagramIcon className="size-5" />
            </a>
            <a
              href={siteConfig.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="inline-flex size-12 items-center justify-center border border-line text-cream transition-colors hover:border-acid hover:text-acid"
            >
              <YouTubeIcon className="size-5" />
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              aria-label="E-Mail"
              className="label-mono inline-flex h-12 items-center border border-line px-4 text-cream transition-colors hover:border-acid hover:text-acid"
            >
              @
            </a>
          </div>
          <p className="label-mono flex gap-4 text-cream/65">
            <Link href="/" className="hover:text-cream">vayve.de</Link>
            <Link href="/impressum" className="hover:text-cream">Impressum</Link>
            <Link href="/datenschutz" className="hover:text-cream">Datenschutz</Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
