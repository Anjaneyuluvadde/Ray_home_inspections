"use client";

import { useEffect, useState } from "react";
import { brand } from "@/lib/content";

const NAV_ITEMS = [
  { label: "Services", href: "#services" },
  { label: "Equipment", href: "#equipment" },
  { label: "Checklists", href: "#checklists" },
  { label: "Contact", href: "#contact" },
] as const;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, { passive: true });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-neutral-950/92 shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
          : "border-b border-transparent bg-gradient-to-b from-black/45 via-black/15 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10 sm:py-5">
        <a href="#top" className="flex flex-col leading-none">
          <span className="text-xl font-semibold tracking-[0.22em] text-white sm:text-2xl">
            {brand.name}
          </span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/75 sm:text-[11px]">
            {brand.descriptor}
          </span>
        </a>

        <nav aria-label="Primary" className="flex items-center">
          <div className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm font-normal tracking-wide text-white/85 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}

            <a
              href="#book"
              className="rounded-full px-4 py-2 text-xs font-semibold tracking-wide text-neutral-950 transition-transform hover:scale-[1.02] active:scale-[0.98] sm:text-sm"
              style={{ backgroundColor: brand.accentColor }}
            >
              Book an inspection
            </a>
          </div>

          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-neutral-950/85 text-white transition-colors hover:bg-neutral-900 md:hidden"
          >
            <span className="sr-only">Menu</span>
            <div className="flex w-4 flex-col gap-1.5">
              <span
                className={`block h-px w-full bg-white transition-transform duration-200 ${
                  menuOpen ? "translate-y-[3.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-px w-full bg-white transition-transform duration-200 ${
                  menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
                }`}
              />
            </div>
          </button>
        </nav>
      </div>

      {menuOpen && (
        <div className="absolute right-6 top-full mt-2 w-60 rounded-2xl border border-white/10 bg-neutral-950/95 p-4 shadow-2xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#book"
              onClick={() => setMenuOpen(false)}
              className="mt-2 rounded-full px-4 py-2.5 text-center text-sm font-semibold text-neutral-950 transition-transform active:scale-[0.98]"
              style={{ backgroundColor: brand.accentColor }}
            >
              Book an inspection
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
