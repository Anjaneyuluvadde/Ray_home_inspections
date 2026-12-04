"use client";

import { brand } from "@/lib/content";

export default function Hero() {
  return (
    <section
      aria-label="Hero"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-screen"
    >
      {/* Bottom centre: small animated scroll indicator */}
      <div className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 sm:bottom-9">
        <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/65">
          Scroll
        </span>
        <div className="relative h-8 w-px overflow-hidden bg-white/25">
          <span
            className="animate-scroll-indicator absolute left-0 top-0 h-3 w-full"
            style={{ backgroundColor: brand.accentColor }}
          />
        </div>
      </div>
    </section>
  );
}
