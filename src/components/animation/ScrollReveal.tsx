import { cn } from "@/lib/utils";

/**
 * Blendet Inhalte beim Hereinscrollen ein — per CSS-Scroll-Animation
 * (.reveal in globals.css), ohne JavaScript. Der Inhalt ist von Anfang an im
 * HTML sichtbar; wo der Browser die Animation nicht kann, bleibt er einfach
 * stehen. `delay` staffelt nebeneinanderliegende Elemente leicht.
 */
export default function ScrollReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("reveal", className)}
      style={delay ? { animationRange: `entry ${Math.round(delay * 100)}% entry ${40 + Math.round(delay * 100)}%` } : undefined}
    >
      {children}
    </div>
  );
}
