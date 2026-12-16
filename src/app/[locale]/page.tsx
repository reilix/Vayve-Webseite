import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { pageUrl, OG_IMAGE } from "@/lib/seo";
import HeroSection from "@/components/sections/home/HeroSection";
import UpcomingEvents from "@/components/sections/home/UpcomingEvents";
import VibeSection from "@/components/sections/home/VibeSection";
import InstagramCTA from "@/components/sections/home/InstagramCTA";
import SetsSection from "@/components/sets/SetsSection";
import Ticker from "@/components/retro/Ticker";

// Inhalte aus der Datenbank: nicht beim Build vorrendern (dort gäbe es nur
// die Seed-Daten der Build-DB), sondern beim ersten Aufruf rendern und dann
// 5 Minuten aus dem Cache ausliefern. Admin-Änderungen leeren den Cache sofort
// (revalidatePath in app/admin/actions.ts).
export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.hero" });
  const title = "VAYVE — Good Vibe Raves";
  const description = t("subtitle");
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: pageUrl("/", locale),
      languages: { de: pageUrl("/", "de"), en: pageUrl("/", "en") },
    },
    openGraph: {
      title,
      description,
      url: pageUrl("/", locale),
      siteName: "VAYVE",
      type: "website",
      locale: locale === "en" ? "en_GB" : "de_DE",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

const TICKER = ["Good Vibe Raves", "Hamburg", "Hard House", "Hard Groove", "Trance", "Bounce", "Vayve:Air", "Open Air"];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <Ticker items={TICKER} />
      <UpcomingEvents locale={locale} />
      <Ticker items={["Live Sets", "Recorded on the floor", "Press play", "VAYVE TV"]} variant="dark" reverse />
      <SetsSection locale={locale} />
      <VibeSection />
      <InstagramCTA />
    </>
  );
}
