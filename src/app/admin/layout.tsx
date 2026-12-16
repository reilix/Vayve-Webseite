import type { Metadata } from "next";
import { fontClasses } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "VAYVE Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${fontClasses} h-full`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col antialiased">
        <div className="min-h-screen bg-[#100722] text-cream">{children}</div>
      </body>
    </html>
  );
}
