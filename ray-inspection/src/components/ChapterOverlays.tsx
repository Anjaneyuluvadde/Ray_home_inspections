"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { brand, chapters } from "@/lib/content";
import { useScrollStore } from "@/lib/scroll-context";

export default function ChapterOverlays() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const activeIndexRef = useRef<number>(-1);
  const { subscribe, getSnapshot } = useScrollStore();

  useEffect(() => {
    const timelines: gsap.core.Timeline[] = [];

    const ctx = gsap.context(() => {
      chapters.forEach((_, index) => {
        const el = cardRefs.current[index];
        if (!el) return;

        const tl = gsap.timeline({ paused: true });

        tl.fromTo(
          el,
          {
            opacity: 0,
            y: 22,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.14,
            ease: "power3.out",
          },
          0
        );

        tl.fromTo(
          el,
          {
            opacity: 1,
            y: 0,
          },
          {
            opacity: 0,
            y: -14,
            duration: 0.14,
            ease: "power2.inOut",
            immediateRender: false,
          },
          0.86
        );

        timelines[index] = tl;
      });
    }, containerRef);

    const syncOverlays = () => {
      const { progress } = getSnapshot();

      const activeIndex = chapters.findIndex((chapter, index) =>
        index === chapters.length - 1
          ? progress >= chapter.start && progress <= chapter.end
          : progress >= chapter.start && progress < chapter.end
      );

      activeIndexRef.current = activeIndex;

      chapters.forEach((chapter, index) => {
        const el = cardRefs.current[index];
        const tl = timelines[index];
        if (!el || !tl) return;

        if (index !== activeIndex) {
          tl.progress(0);
          el.style.visibility = "hidden";
          return;
        }

        const span = chapter.end - chapter.start;
        const localProgress =
          span > 0
            ? Math.min(1, Math.max(0, (progress - chapter.start) / span))
            : 0;
        const displayProgress =
          index === 0 && localProgress < 0.14 ? 0.14 : localProgress;

        tl.progress(displayProgress);
        el.style.visibility =
          index === 0
            ? localProgress < 1
              ? "visible"
              : "hidden"
            : localProgress > 0 && localProgress < 1
              ? "visible"
              : "hidden";
      });
    };

    syncOverlays();
    const unsubscribe = subscribe(syncOverlays);

    return () => {
      unsubscribe();
      ctx.revert();
    };
  }, [getSnapshot, subscribe]);

  // Subtle mouse parallax on active glassmorphism card (disabled on touch or reduced motion)
  useEffect(() => {
    const pointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let quickSetters: {
      x: (value: number) => void;
      y: (value: number) => void;
    }[] = [];

    const resetParallax = () => {
      parallaxRefs.current.forEach((wrapper) => {
        if (!wrapper) return;
        gsap.killTweensOf(wrapper);
        gsap.set(wrapper, { x: 0, y: 0 });
      });
    };

    const onMouseMove = (event: MouseEvent) => {
      const idx = activeIndexRef.current;
      if (idx < 0 || !quickSetters[idx]) return;

      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;

      quickSetters[idx].x(nx * 18);
      quickSetters[idx].y(ny * 12);
    };

    const onMouseLeave = () => {
      const idx = activeIndexRef.current;
      if (idx < 0 || !quickSetters[idx]) return;
      quickSetters[idx].x(0);
      quickSetters[idx].y(0);
    };

    let attached = false;

    const syncListeners = () => {
      const shouldEnable = pointerQuery.matches && !motionQuery.matches;

      if (shouldEnable && !attached) {
        quickSetters = parallaxRefs.current.map((wrapper) => {
          if (!wrapper) {
            return { x: () => undefined, y: () => undefined };
          }
          return {
            x: gsap.quickTo(wrapper, "x", {
              duration: 0.65,
              ease: "power3.out",
            }),
            y: gsap.quickTo(wrapper, "y", {
              duration: 0.65,
              ease: "power3.out",
            }),
          };
        });
        window.addEventListener("mousemove", onMouseMove, { passive: true });
        document.documentElement.addEventListener("mouseleave", onMouseLeave, {
          passive: true,
        });
        attached = true;
      } else if (!shouldEnable && attached) {
        window.removeEventListener("mousemove", onMouseMove);
        document.documentElement.removeEventListener(
          "mouseleave",
          onMouseLeave
        );
        resetParallax();
        attached = false;
      }
    };

    syncListeners();
    pointerQuery.addEventListener("change", syncListeners);
    motionQuery.addEventListener("change", syncListeners);

    return () => {
      pointerQuery.removeEventListener("change", syncListeners);
      motionQuery.removeEventListener("change", syncListeners);
      if (attached) {
        window.removeEventListener("mousemove", onMouseMove);
        document.documentElement.removeEventListener(
          "mouseleave",
          onMouseLeave
        );
      }
      resetParallax();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-10"
    >
      {chapters.map((chapter, index) => (
        <div
          key={chapter.id}
          className="absolute inset-x-4 bottom-20 md:inset-x-auto md:bottom-auto md:left-8 md:top-1/2 md:w-[340px] md:-translate-y-1/2 lg:left-12 lg:w-[360px]"
        >
          <div
            ref={(el) => {
              parallaxRefs.current[index] = el;
            }}
          >
            <article
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              style={{ opacity: 0, visibility: "hidden" }}
              className="will-change-transform rounded-2xl border border-white/15 bg-neutral-950/88 p-5 shadow-[0_16px_48px_rgba(0,0,0,0.45)] ring-1 ring-black/25 sm:p-6"
            >
              <div className="mb-2.5 flex items-center gap-2.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: brand.accentColor }}
                />
                <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/75">
                  {String(index + 1).padStart(2, "0")} / {chapter.label}
                </span>
              </div>

              <h2 className="text-xl font-semibold leading-snug tracking-tight text-white sm:text-2xl">
                {chapter.headline}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-neutral-200/90">
                {chapter.sub}
              </p>
            </article>
          </div>
        </div>
      ))}
    </div>
  );
}
