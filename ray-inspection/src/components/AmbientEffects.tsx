const FILM_GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`;

export default function AmbientEffects() {
  return (
    <>
      {/* Soft edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 66%, rgba(0, 0, 0, 0.28) 100%)",
        }}
      />

      {/* Ultra-subtle tiled film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[6] opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: FILM_GRAIN_SVG,
          backgroundRepeat: "repeat",
          backgroundSize: "160px 160px",
        }}
      />
    </>
  );
}
