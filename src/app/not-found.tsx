import { fontClasses } from "@/lib/fonts";
import NotFoundContent from "@/components/layout/NotFoundContent";

/** Unbekannte URLs außerhalb der Sprachrouten — eigenes <html>, da das Root-Layout keins rendert. */
export default function NotFound() {
  return (
    <html lang="de" className={`${fontClasses} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <NotFoundContent />
      </body>
    </html>
  );
}
