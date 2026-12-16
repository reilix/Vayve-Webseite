"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { navLinks, siteConfig } from "@/lib/constants";
import { cn } from "@/lib/utils";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "@/components/brand/Logo";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape schließt das Menü
  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  // Immer gerendert und per CSS ein-/ausgeblendet (statt framer-motion):
  // spart die Animations-Bibliothek auf jeder Seite. `inert` nimmt das
  // geschlossene Menü aus Tab-Reihenfolge und Screenreader.
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menü"
      inert={!isOpen}
      data-open={isOpen}
      className="mobile-nav fixed inset-0 z-[70] flex flex-col bg-background"
    >
      <div className="absolute inset-0 bg-grid opacity-70" />
      <div className="relative flex h-16 items-center justify-between border-b border-line px-4">
        <Logo className="h-8" />
        <button
          ref={closeRef}
          onClick={onClose}
          className="inline-flex size-11 cursor-pointer items-center justify-center border border-line text-cream hover:border-acid hover:text-acid"
          aria-label="Menü schließen"
        >
          <X size={22} />
        </button>
      </div>

      <nav className="relative flex flex-1 flex-col justify-center px-4">
        {navLinks.map((link, i) => {
          const active =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <div
              key={link.key}
              style={{ transitionDelay: isOpen ? `${120 + i * 40}ms` : "0ms" }}
              className="mobile-nav-item border-b border-line"
            >
              <Link
                href={link.href}
                onClick={onClose}
                className={cn(
                  "block py-3.5 font-display text-[2.4rem] leading-none transition-colors",
                  active ? "text-acid" : "text-cream hover:text-acid",
                )}
              >
                {t(link.key)}
              </Link>
            </div>
          );
        })}
      </nav>

      <div className="relative space-y-5 border-t border-line p-4">
        <Link
          href="/tickets"
          onClick={onClose}
          className="btn-hard btn-acid w-full"
        >
          {t("tickets")} →
        </Link>
        <div className="flex items-center justify-between">
          <LanguageSwitcher />
          <div className="label-mono flex gap-4">
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cream/70 hover:text-acid"
            >
              IG ↗
            </a>
            <a
              href={siteConfig.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cream/70 hover:text-acid"
            >
              YT ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
