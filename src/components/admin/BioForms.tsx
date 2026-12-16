"use client";

import { useActionState } from "react";
import {
  createBioLinkAction,
  deleteBioLinkAction,
  moveBioLinkAction,
  saveBioSettingsAction,
  updateBioLinkAction,
  type BioActionState,
} from "@/app/admin/bio-actions";
import type { BioLink, BioSettings } from "@/lib/db/bio";

const field =
  "w-full rounded-[14px] bg-[#160c2c] border border-white/10 px-4 py-2.5 text-cream placeholder:text-muted/50 outline-none focus:border-primary transition-colors";
const label = "block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5";
const primaryBtn =
  "rounded-full bg-primary px-5 py-2.5 font-display font-bold text-white hover:bg-primary-dark transition-colors cursor-pointer disabled:opacity-50";
const iconBtn =
  "inline-flex size-9 items-center justify-center rounded-full border border-white/15 text-cream hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default";

function Status({ state }: { state: BioActionState }) {
  if (state.error) return <p className="text-sm text-error">{state.error}</p>;
  if (state.ok) return <p className="text-sm text-success">{state.ok}</p>;
  return null;
}

export function BioSettingsForm({
  settings,
  limits,
}: {
  settings: BioSettings;
  limits: { events: number; sets: number };
}) {
  const [state, action, pending] = useActionState(saveBioSettingsAction, {});
  return (
    <form action={action} className="space-y-5 rounded-[18px] border border-white/10 bg-[#120826] p-6">
      <div>
        <label className={label} htmlFor="intro">Text unter dem Logo</label>
        <input id="intro" name="intro" maxLength={200} defaultValue={settings.intro} className={field}
          placeholder="z. B. Good Vibe Raves aus Hamburg" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="eventCount">Kommende Events (0 = ausblenden)</label>
          <input id="eventCount" name="eventCount" type="number" min={0} max={limits.events}
            defaultValue={settings.eventCount} className={field} />
        </div>
        <div>
          <label className={label} htmlFor="setCount">YouTube-Sets (0 = ausblenden)</label>
          <input id="setCount" name="setCount" type="number" min={0} max={limits.sets}
            defaultValue={settings.setCount} className={field} />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className={primaryBtn} disabled={pending}>Speichern</button>
        <Status state={state} />
      </div>
    </form>
  );
}

export function NewBioLinkForm() {
  const [state, action, pending] = useActionState(createBioLinkAction, {});
  return (
    <form action={action} className="space-y-4 rounded-[18px] border border-dashed border-white/15 p-6">
      <p className="font-display font-bold text-cream">Neuer Button</p>
      <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
        <div>
          <label className={label} htmlFor="new-label">Beschriftung</label>
          <input id="new-label" name="label" required maxLength={80} className={field} placeholder="z. B. Merch"
            defaultValue={state.values?.label} />
        </div>
        <div>
          <label className={label} htmlFor="new-url">Link</label>
          <input id="new-url" name="url" required maxLength={500} className={field}
            placeholder="/tickets, https://… oder mailto:…" defaultValue={state.values?.url} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-cream cursor-pointer">
          <input type="checkbox" name="highlight" className="size-4 accent-pink-500"
            defaultChecked={state.values?.highlight} />
          Hervorheben (grüner Button)
        </label>
        <button className={primaryBtn} disabled={pending}>Hinzufügen</button>
        <Status state={state} />
      </div>
    </form>
  );
}

export function BioLinkRow({ link, first, last }: { link: BioLink; first: boolean; last: boolean }) {
  const [state, action, pending] = useActionState(updateBioLinkAction, {});
  const v = state.values ?? {
    label: link.label,
    url: link.url,
    highlight: link.highlight === 1,
    active: link.active === 1,
  };
  return (
    <li className="rounded-[18px] border border-white/10 bg-[#120826] p-4">
      <div className="flex gap-3">
        {/* Reihenfolge */}
        <div className="flex flex-col gap-1.5">
          <form action={moveBioLinkAction}>
            <input type="hidden" name="id" value={link.id} />
            <input type="hidden" name="direction" value="up" />
            <button className={iconBtn} disabled={first} aria-label="Nach oben">↑</button>
          </form>
          <form action={moveBioLinkAction}>
            <input type="hidden" name="id" value={link.id} />
            <input type="hidden" name="direction" value="down" />
            <button className={iconBtn} disabled={last} aria-label="Nach unten">↓</button>
          </form>
        </div>

        <form action={action} className="min-w-0 flex-1 space-y-3">
          <input type="hidden" name="id" value={link.id} />
          <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
            <input name="label" required maxLength={80} defaultValue={v.label} className={field}
              aria-label="Beschriftung" />
            <input name="url" required maxLength={500} defaultValue={v.url} className={field}
              aria-label="Link" />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <label className="flex items-center gap-2 text-sm text-cream cursor-pointer">
              <input type="checkbox" name="active" defaultChecked={v.active} className="size-4 accent-pink-500" />
              Sichtbar
            </label>
            <label className="flex items-center gap-2 text-sm text-cream cursor-pointer">
              <input type="checkbox" name="highlight" defaultChecked={v.highlight} className="size-4 accent-pink-500" />
              Hervorheben
            </label>
            <button className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-cream hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-50"
              disabled={pending}>
              Speichern
            </button>
            <Status state={state} />
          </div>
        </form>

        <form
          action={deleteBioLinkAction}
          onSubmit={(e) => {
            if (!confirm(`„${link.label}“ löschen?`)) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={link.id} />
          <button className="rounded-full px-3 py-1.5 text-sm text-error hover:bg-error/10 transition-colors cursor-pointer">
            Löschen
          </button>
        </form>
      </div>
    </li>
  );
}
