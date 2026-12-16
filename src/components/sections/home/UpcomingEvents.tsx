import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listUpcoming } from "@/lib/db/events";
import EventCard from "@/components/events/EventCard";
import Container from "@/components/layout/Container";
import SectionHeader from "@/components/retro/SectionHeader";
import { getUploadSize } from "@/lib/image-size";
import type { EventRecord } from "@/lib/db/events";

/** Plätze einer Reihe auf dem Desktop (drei Spalten). */
const ROW = 3;

/**
 * Wählt die nächsten Events so, dass die Desktop-Reihe genau voll wird: Ein
 * Querformat-Flyer belegt zwei Plätze. Passt ein breites Event nicht mehr in
 * die Reihe, rückt das nächste schmale nach — die übrigen stehen unter
 * „Alle Events“.
 */
async function fillRow(candidates: EventRecord[]): Promise<EventRecord[]> {
  const picked: EventRecord[] = [];
  let used = 0;
  for (const ev of candidates) {
    const size = await getUploadSize(ev.cover_image);
    const slots = size && size.width / size.height >= 1.15 ? 2 : 1;
    if (used + slots > ROW) continue;
    picked.push(ev);
    used += slots;
    if (used === ROW) break;
  }
  return picked;
}

export default async function UpcomingEvents({ locale }: { locale: string }) {
  const t = await getTranslations("home.upcoming");
  const events = await fillRow(listUpcoming(12));

  return (
    <section className="relative py-20 md:py-28">
      <Container>
        <SectionHeader
          eyebrow={t("eyebrow")}
          title={t("title")}
          action={
            <Link href="/events" className="btn-hard btn-ghost">
              {t("viewAll")} →
            </Link>
          }
        />

        {events.length === 0 ? (
          <p className="label-mono border border-dashed border-line px-6 py-16 text-center text-muted">
            {t("empty")}
          </p>
        ) : (
          <div className="grid grid-flow-row-dense grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => (
              <EventCard key={ev.id} event={ev} locale={locale} wideFrom="lg" />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
