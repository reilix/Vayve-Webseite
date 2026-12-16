import AdminHeader from "@/components/admin/AdminHeader";
import { BioLinkRow, BioSettingsForm, NewBioLinkForm } from "@/components/admin/BioForms";
import { BIO_LIMITS, getBioSettings, listBioLinks } from "@/lib/db/bio";

export const dynamic = "force-dynamic";

export default function AdminBioPage() {
  const settings = getBioSettings();
  const links = listBioLinks();

  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-3xl space-y-10 px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-cream">Link in Bio</h1>
            <p className="mt-1 text-sm text-muted">
              Die Seite für dein Instagram-Profil:{" "}
              <a href="/links" target="_blank" className="text-primary hover:underline">vayve.de/links</a>.
              Nächstes Event und Sets kommen automatisch aus den Events bzw. von YouTube.
            </p>
          </div>
          <a href="/links" target="_blank"
            className="rounded-full border border-white/15 px-4 py-2 text-sm text-cream hover:bg-white/5 transition-colors">
            Vorschau ↗
          </a>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-cream">Einstellungen</h2>
          <BioSettingsForm settings={settings} limits={BIO_LIMITS} />
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-cream">Buttons</h2>
          <p className="text-sm text-muted">
            Erscheinen in dieser Reihenfolge unter dem nächsten Event. „Hervorheben“ macht den Button grün —
            sparsam einsetzen, am besten nur für Tickets.
          </p>
          {links.length === 0 ? (
            <p className="rounded-[18px] border border-white/10 bg-[#160c2c] px-6 py-8 text-center text-muted">
              Noch keine Buttons.
            </p>
          ) : (
            <ul className="space-y-3">
              {links.map((l, i) => (
                <BioLinkRow key={`${l.id}-${l.position}-${l.label}-${l.url}-${l.active}-${l.highlight}`}
                  link={l} first={i === 0} last={i === links.length - 1} />
              ))}
            </ul>
          )}
          <NewBioLinkForm />
        </section>
      </main>
    </>
  );
}
