"use server";

import { revalidatePath } from "next/cache";
import { isAuthenticated } from "@/lib/auth";
import {
  createBioLink,
  deleteBioLink,
  moveBioLink,
  saveBioSettings,
  updateBioLink,
} from "@/lib/db/bio";
import { normalizeBioUrl } from "@/lib/bio-url";

export type BioActionState = {
  error?: string;
  ok?: string;
  /** Eingaben bei einem Fehler zurückgeben — React setzt das Formular nach dem Absenden zurück. */
  values?: { label: string; url: string; highlight: boolean; active?: boolean };
};

async function requireAuth() {
  if (!(await isAuthenticated())) throw new Error("Unauthorized");
}

function text(formData: FormData, key: string, max: number): string {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function refresh() {
  revalidatePath("/links");
  revalidatePath("/admin/links");
}

export async function saveBioSettingsAction(
  _prev: BioActionState,
  formData: FormData,
): Promise<BioActionState> {
  await requireAuth();
  saveBioSettings({
    intro: text(formData, "intro", 200),
    eventCount: Number(formData.get("eventCount") ?? 0) || 0,
    setCount: Number(formData.get("setCount") ?? 0) || 0,
  });
  refresh();
  return { ok: "Gespeichert." };
}

export async function createBioLinkAction(
  _prev: BioActionState,
  formData: FormData,
): Promise<BioActionState> {
  await requireAuth();
  const label = text(formData, "label", 80);
  const rawUrl = text(formData, "url", 500);
  const url = normalizeBioUrl(rawUrl);
  const values = { label, url: rawUrl, highlight: formData.get("highlight") === "on" };
  if (!label) return { error: "Bitte eine Beschriftung eingeben.", values };
  if (!url) return { error: "Ungültiger Link. Erlaubt: /seite, https://…, mailto:…", values };
  createBioLink({ label, url, highlight: formData.get("highlight") === "on" });
  refresh();
  return { ok: `„${label}“ hinzugefügt.` };
}

export async function updateBioLinkAction(
  _prev: BioActionState,
  formData: FormData,
): Promise<BioActionState> {
  await requireAuth();
  const id = String(formData.get("id") ?? "");
  const label = text(formData, "label", 80);
  const rawUrl = text(formData, "url", 500);
  const url = normalizeBioUrl(rawUrl);
  const values = {
    label,
    url: rawUrl,
    highlight: formData.get("highlight") === "on",
    active: formData.get("active") === "on",
  };
  if (!label) return { error: "Beschriftung fehlt.", values };
  if (!url) return { error: "Ungültiger Link. Erlaubt: /seite, https://…, mailto:…", values };
  updateBioLink(id, {
    label,
    url,
    highlight: formData.get("highlight") === "on",
    active: formData.get("active") === "on",
  });
  refresh();
  return { ok: "Gespeichert." };
}

export async function deleteBioLinkAction(formData: FormData): Promise<void> {
  await requireAuth();
  deleteBioLink(String(formData.get("id") ?? ""));
  refresh();
}

export async function moveBioLinkAction(formData: FormData): Promise<void> {
  await requireAuth();
  const dir = formData.get("direction") === "up" ? "up" : "down";
  moveBioLink(String(formData.get("id") ?? ""), dir);
  refresh();
}
