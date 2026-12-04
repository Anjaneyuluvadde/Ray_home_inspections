"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brand, FRAME_COUNT } from "@/lib/content";
import { useScrollActions } from "@/lib/scroll-context";
import { useLenis } from "@/hooks/useLenis";

const PRELOAD_FRAME_LIMIT = Math.min(150, FRAME_COUNT);
const PRELOAD_CONCURRENCY = 10;
const BACKGROUND_CONCURRENCY = 6;
const MOBILE_BREAKPOINT = 768;

function getFrameSrc(index: number): string {
  const frameNumber = String(index + 1).padStart(4, "0");
  return `/frames/frame_${frameNumber}.jpg`;
}

function getEffectiveFrame(rawFrame: number, mobile: boolean): number {
  const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, rawFrame));
  if (!mobile || clamped === FRAME_COUNT - 1) return clamped;
  return clamped - (clamped % 2);
}

function loadAndDecodeFrame(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";

    img.onload = async () => {
      try {
        if (typeof img.decode === "function") {
          await img.decode();
        }
      } catch {
        // Fallback: onload already completed, image can still be drawn
      }
      resolve(img);
    };

    img.onerror = () => {
      resolve(null);
    };

    img.src = src;
  });
}

async function runPool(
  indices: number[],
  concurrency: number,
  isCancelled: () => boolean,
  onIndex: (index: number) => Promise<void>
): Promise<void> {
  let cursor = 0;

  async function worker() {
    while (!isCancelled()) {
      const next = cursor++;
      if (next >= indices.length) return;
      await onIndex(indices[next]);
    }
  }

  const workerCount = Math.min(concurrency, indices.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
}

export default function FrameCanvas() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    new Array<HTMLImageElement | null>(FRAME_COUNT).fill(null)
  );
  const isMobileRef = useRef<boolean>(false);
  const currentFrameRef = useRef<number>(0);
  const targetDrawFrameRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const { setScrollProgress, registerScrollTrigger, registerLenis } =
    useScrollActions();

  const [loadPercent, setLoadPercent] = useState<number>(0);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [preloaderMounted, setPreloaderMounted] = useState<boolean>(true);
  const [needsDesktopBackfill, setNeedsDesktopBackfill] =
    useState<boolean>(false);

  useLenis({ locked: !isReady, onInstance: registerLenis });

  const findNearestLoadedFrame = useCallback((index: number): HTMLImageElement | null => {
    const exact = framesRef.current[index];
    if (exact && exact.naturalWidth > 0) return exact;

    for (let offset = 1; offset < FRAME_COUNT; offset += 1) {
      const prev = index - offset;
      if (prev >= 0) {
        const prevImg = framesRef.current[prev];
        if (prevImg && prevImg.naturalWidth > 0) return prevImg;
      }
      const next = index + offset;
      if (next < FRAME_COUNT) {
        const nextImg = framesRef.current[next];
        if (nextImg && nextImg.naturalWidth > 0) return nextImg;
      }
    }

    return null;
  }, []);

  const drawFrame = useCallback(
    (index: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
      const exactImg = framesRef.current[clamped];
      const img =
        exactImg && exactImg.naturalWidth > 0
          ? exactImg
          : findNearestLoadedFrame(clamped);

      if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) return;

      const { width: cw, height: ch } = sizeRef.current;
      if (cw === 0 || ch === 0) return;

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // Cover-fit scaling: fill canvas while preserving aspect ratio, centred
      const scale = Math.max(cw / iw, ch / ih);
      const drawWidth = iw * scale;
      const drawHeight = ih * scale;
      const offsetX = (cw - drawWidth) / 2;
      const offsetY = (ch - drawHeight) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

      if (exactImg && exactImg.naturalWidth > 0) {
        lastDrawnFrameRef.current = clamped;
      }
    },
    [findNearestLoadedFrame]
  );

  const scheduleDraw = useCallback(() => {
    if (rafIdRef.current !== null) return;

    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const frameToDraw = targetDrawFrameRef.current;
      if (frameToDraw !== lastDrawnFrameRef.current) {
        drawFrame(frameToDraw);
      }
    });
  }, [drawFrame]);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const pinContainer = pinRef.current;
    if (!canvas || !pinContainer) return;

    const rect = pinContainer.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;
    // Cap DPR at 2 for steady 60 FPS while remaining sharp on retina displays
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const wasMobile = isMobileRef.current;
    const nowMobile = width < MOBILE_BREAKPOINT;
    isMobileRef.current = nowMobile;

    if (wasMobile && !nowMobile) {
      setNeedsDesktopBackfill(true);
    }

    sizeRef.current = { width, height };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext("2d", { alpha: false });
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    targetDrawFrameRef.current = getEffectiveFrame(
      currentFrameRef.current,
      nowMobile
    );
    // Force redraw onto newly sized backing buffer
    lastDrawnFrameRef.current = -1;
    drawFrame(targetDrawFrameRef.current);
  }, [drawFrame]);

  // Resize & retina DPR handling
  useEffect(() => {
    syncCanvasSize();

    const pinContainer = pinRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && pinContainer
        ? new ResizeObserver(() => syncCanvasSize())
        : null;

    if (observer && pinContainer) {
      observer.observe(pinContainer);
    }

    window.addEventListener("resize", syncCanvasSize, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [syncCanvasSize]);

  // One pinned GSAP ScrollTrigger section (~600vh), scrubbing frames strictly on scroll
  useEffect(() => {
    const section = sectionRef.current;
    const pinContainer = pinRef.current;
    if (!section || !pinContainer) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        pin: pinContainer,
        pinSpacing: false,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = Math.min(1, Math.max(0, self.progress));
          const nextFrame = Math.floor(progress * (FRAME_COUNT - 1));
          setScrollProgress(progress, nextFrame);

          if (nextFrame !== currentFrameRef.current) {
            currentFrameRef.current = nextFrame;
            const nextDrawFrame = getEffectiveFrame(
              nextFrame,
              isMobileRef.current
            );
            if (nextDrawFrame !== targetDrawFrameRef.current) {
              targetDrawFrameRef.current = nextDrawFrame;
              scheduleDraw();
            }
          }
        },
      });

      registerScrollTrigger(trigger);

      // Sync initial scroll progress (e.g. if page reloaded mid-scroll)
      const initialProgress = Math.min(1, Math.max(0, trigger.progress));
      const initialFrame = Math.floor(initialProgress * (FRAME_COUNT - 1));
      setScrollProgress(initialProgress, initialFrame);
      if (initialFrame !== currentFrameRef.current) {
        currentFrameRef.current = initialFrame;
        targetDrawFrameRef.current = getEffectiveFrame(
          initialFrame,
          isMobileRef.current
        );
        scheduleDraw();
      }
    }, sectionRef);

    return () => {
      registerScrollTrigger(null);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      ctx.revert();
    };
  }, [registerScrollTrigger, scheduleDraw, setScrollProgress]);

  // Lock page scroll while initial frames are preloading, refresh ScrollTrigger once ready
  useEffect(() => {
    if (!isReady) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    ScrollTrigger.refresh();
  }, [isReady]);

  // Preload first 150 frames (or every 2nd frame on mobile), then cache remaining frames in the background
  useEffect(() => {
    let cancelled = false;
    const isCancelled = () => cancelled;

    const mobile = window.innerWidth < MOBILE_BREAKPOINT;
    isMobileRef.current = mobile;
    const step = mobile ? 2 : 1;

    const preloadIndices: number[] = [];
    for (let i = 0; i < PRELOAD_FRAME_LIMIT; i += step) {
      preloadIndices.push(i);
    }

    const backgroundIndices: number[] = [];
    for (let i = PRELOAD_FRAME_LIMIT; i < FRAME_COUNT; i += step) {
      backgroundIndices.push(i);
    }
    if (
      mobile &&
      backgroundIndices[backgroundIndices.length - 1] !== FRAME_COUNT - 1
    ) {
      backgroundIndices.push(FRAME_COUNT - 1);
    }

    let completed = 0;
    const preloadTotal = preloadIndices.length;

    async function loadSequence() {
      await runPool(
        preloadIndices,
        PRELOAD_CONCURRENCY,
        isCancelled,
        async (index) => {
          if (framesRef.current[index]) {
            completed += 1;
            if (!cancelled) {
              setLoadPercent(Math.round((completed / preloadTotal) * 100));
            }
            return;
          }

          const img = await loadAndDecodeFrame(getFrameSrc(index));
          if (cancelled) return;

          if (img) {
            framesRef.current[index] = img;
            if (index === targetDrawFrameRef.current) {
              lastDrawnFrameRef.current = -1;
              scheduleDraw();
            }
          }

          completed += 1;
          setLoadPercent(Math.round((completed / preloadTotal) * 100));
        }
      );

      if (cancelled) return;

      setLoadPercent(100);
      setIsReady(true);
      lastDrawnFrameRef.current = -1;
      scheduleDraw();

      if (backgroundIndices.length > 0) {
        void runPool(
          backgroundIndices,
          BACKGROUND_CONCURRENCY,
          isCancelled,
          async (index) => {
            if (framesRef.current[index]) return;
            const img = await loadAndDecodeFrame(getFrameSrc(index));
            if (cancelled || !img) return;
            framesRef.current[index] = img;
            if (index === targetDrawFrameRef.current) {
              lastDrawnFrameRef.current = -1;
              scheduleDraw();
            }
          }
        );
      }
    }

    void loadSequence();

    return () => {
      cancelled = true;
    };
  }, [scheduleDraw]);

  // Backfill skipped odd frames if resized from mobile to desktop
  useEffect(() => {
    if (!needsDesktopBackfill || !isReady) return;

    let cancelled = false;
    const missingIndices: number[] = [];
    for (let i = 0; i < FRAME_COUNT; i += 1) {
      if (!framesRef.current[i]) {
        missingIndices.push(i);
      }
    }

    if (missingIndices.length === 0) return;

    void runPool(
      missingIndices,
      BACKGROUND_CONCURRENCY,
      () => cancelled,
      async (index) => {
        if (framesRef.current[index]) return;
        const img = await loadAndDecodeFrame(getFrameSrc(index));
        if (cancelled || !img) return;
        framesRef.current[index] = img;
        if (index === targetDrawFrameRef.current) {
          lastDrawnFrameRef.current = -1;
          scheduleDraw();
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [isReady, needsDesktopBackfill, scheduleDraw]);

  // Remove preloader from DOM after fade-out completes
  useEffect(() => {
    if (!isReady) return;
    const timeout = window.setTimeout(() => {
      setPreloaderMounted(false);
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [isReady]);

  return (
    <section
      ref={sectionRef}
      className="relative h-[600vh] w-full bg-neutral-950"
    >
      <div ref={pinRef} className="h-screen w-screen overflow-hidden">
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label={`${brand.name} ${brand.descriptor} sequence`}
        />
      </div>

      {preloaderMounted && (
        <div
          aria-hidden={isReady}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-neutral-950 text-white transition-opacity duration-500 ${
            isReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex w-56 flex-col items-center gap-4">
            <div className="flex items-baseline gap-2 tracking-widest">
              <span className="text-lg font-semibold">{brand.name}</span>
              <span className="text-xs uppercase text-neutral-400">
                {brand.descriptor}
              </span>
            </div>

            <div className="h-0.5 w-full overflow-hidden rounded-full bg-neutral-800">
              <div
                className="h-full transition-[width] duration-150 ease-out"
                style={{
                  width: `${loadPercent}%`,
                  backgroundColor: brand.accentColor,
                }}
              />
            </div>

            <span className="font-mono text-sm tabular-nums text-neutral-300">
              {loadPercent}%
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
