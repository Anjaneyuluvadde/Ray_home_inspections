import { brand } from "@/lib/content";

export default function FloatingWhatsApp() {
  const href = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(
    `Hi ${brand.name}, I would like to book a building inspection.`
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with RAY on WhatsApp"
      className="fixed bottom-5 right-4 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-neutral-950/80 p-3 text-white shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-transform duration-200 hover:scale-[1.04] hover:border-white/30 active:scale-[0.97] sm:bottom-7 sm:right-8 sm:px-4 sm:py-2.5"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-5 w-5 shrink-0 fill-[#25D366]"
      >
        <path d="M12.03 2C6.51 2 2.04 6.47 2.04 11.99c0 1.76.46 3.48 1.34 5L2 22l5.15-1.35a9.95 9.95 0 0 0 4.88 1.27h.01c5.52 0 9.99-4.47 9.99-9.99C22.03 6.47 17.55 2 12.03 2Zm5.82 14.15c-.25.7-1.45 1.34-2.01 1.41-.51.07-1.16.1-1.87-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .39.01.56.01.18 0 .42-.07.66.5.25.59.84 2.05.91 2.2.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.13 1.01 2.09 1.32 2.39 1.47.3.15.48.13.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.17 1.43Z" />
      </svg>
      <span className="hidden text-xs font-medium tracking-wide text-white/90 sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
