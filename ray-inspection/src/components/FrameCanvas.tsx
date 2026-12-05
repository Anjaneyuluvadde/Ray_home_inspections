"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brand, chapters, FRAME_COUNT } from "@/lib/content";
import { useScrollActions } from "@/lib/scroll-context";
import { useLenis } from "@/hooks/useLenis";

const DECODE_CONCURRENCY = 12;
const INITIAL_PRELOAD_COUNT = 150;
const BACKGROUND_DECODE_CONCURRENCY = 2;
const BACKGROUND_START_DELAY_MS = 1600;
const GPU_WARMUP_FRAMES = [0, 1, 2, 14, 28, 42, 56, 70] as const;
const AUTO_SNAP_DURATION_S = 2.1;
const AUTO_SNAP_COOLDOWN_MS = 1350;
const AUTO_SNAP_EASING = (t: number) => 1 - Math.pow(1 - t, 3);
const AUTO_SNAP_WHEEL_THRESHOLD = 10;
const AUTO_SNAP_TOUCH_THRESHOLD = 36;
const AUTO_SNAP_STOP_EPSILON = 0.015;
const MOBILE_BREAKPOINT = 768;
const FRAME_EASE_FACTOR = 0.12;
const MAX_DPR = 1.5;
const IS_PERF_LOG_ENABLED =
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_PERF_LOG === "1";
const PERF_LOG_INTERVAL_MS = 2000;

export interface FrameDrawStats {
  lastMs: number;
  avgMs: number;
  maxMs: number;
  draws: number;
}

declare global {
  interface Window {
    __RAY_DRAW_STATS__?: FrameDrawStats;
  }
}

function getFrameSrc(index: number): string {
  const frameNumber = String(index + 1).padStart(4, "0");
  return `/frames/frame_${frameNumber}.jpg`;
}

function getEffectiveFrame(rawFrame: number, mobile: boolean): number {
  const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, rawFrame));
  if (
    !mobile ||
    clamped < INITIAL_PRELOAD_COUNT ||
    clamped === FRAME_COUNT - 1
  ) {
    return clamped;
  }
  return clamped - (clamped % 2);
}

function nextAnimationFrame(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
}

async function decodeFrameBitmap(
  src: string,
  signal: AbortSignal
): Promise<ImageBitmap | null> {
  try {
    const response = await fetch(src, { signal });
    if (!response.ok) return null;
    const blob = await response.blob();
    if (signal.aborted) return null;
    return await createImageBitmap(blob);
  } catch {
    return null;
  }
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
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const framesRef = useRef<(ImageBitmap | null)[]>(
    new Array<ImageBitmap | null>(FRAME_COUNT).fill(null)
  );
  const isMobileRef = useRef<boolean>(false);
  const heroTriggerRef = useRef<ScrollTrigger | null>(null);
  const heroLenisRef = useRef<Lenis | null>(null);
  const targetFrameRef = useRef<number>(0);
  const easedFrameRef = useRef<number>(0);
  const roundedFrameRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const statsRef = useRef<{
    totalMs: number;
    maxMs: number;
    draws: number;
    windowTotalMs: number;
    windowMaxMs: number;
    windowDraws: number;
  }>({
    totalMs: 0,
    maxMs: 0,
    draws: 0,
    windowTotalMs: 0,
    windowMaxMs: 0,
    windowDraws: 0,
  });

  const {
    setScrollProgress,
    registerScrollTrigger,
    registerLenis,
    autoSnapEnabled,
  } = useScrollActions();

  const [loadPercent, setLoadPercent] = useState<number>(0);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [preloaderMounted, setPreloaderMounted] = useState<boolean>(true);
  const [needsDesktopBackfill, setNeedsDesktopBackfill] =
    useState<boolean>(false);

  const handleLenisInstance = useCallback(
    (instance: Lenis | null) => {
      heroLenisRef.current = instance;
      registerLenis(instance);
    },
    [registerLenis]
  );

  useLenis({ locked: !isReady, onInstance: handleLenisInstance });

  const findNearestLoadedBitmap = useCallback(
    (index: number): ImageBitmap | null => {
      const exact = framesRef.current[index];
      if (exact && exact.width > 0) return exact;

      for (let offset = 1; offset < FRAME_COUNT; offset += 1) {
        const prev = index - offset;
        if (prev >= 0) {
          const prevBmp = framesRef.current[prev];
          if (prevBmp && prevBmp.width > 0) return prevBmp;
        }
        const next = index + offset;
        if (next < FRAME_COUNT) {
          const nextBmp = framesRef.current[next];
          if (nextBmp && nextBmp.width > 0) return nextBmp;
        }
      }

      return null;
    },
    []
  );

  const drawFrame = useCallback(
    (index: number, recordPerf = true) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      let ctx = ctxRef.current;
      if (!ctx) {
        ctx = canvas.getContext("2d", { alpha: false });
        ctxRef.current = ctx;
      }
      if (!ctx) return;

      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
      const exactBitmap = framesRef.current[clamped];
      const bitmap =
        exactBitmap && exactBitmap.width > 0
          ? exactBitmap
          : findNearestLoadedBitmap(clamped);

      if (!bitmap || bitmap.width === 0 || bitmap.height === 0) return;

      const { width: cw, height: ch } = sizeRef.current;
      if (cw === 0 || ch === 0) return;

      const iw = bitmap.width;
      const ih = bitmap.height;

      // Cover-fit scaling: fill canvas while preserving aspect ratio, centred
      const scale = Math.max(cw / iw, ch / ih);
      const drawWidth = iw * scale;
      const drawHeight = ih * scale;
      const offsetX = (cw - drawWidth) / 2;
      const offsetY = (ch - drawHeight) / 2;

      if (IS_PERF_LOG_ENABLED && recordPerf) {
        const t0 = performance.now();
        ctx.drawImage(bitmap, offsetX, offsetY, drawWidth, drawHeight);
        const drawMs = performance.now() - t0;

        const stats = statsRef.current;
        stats.draws += 1;
        stats.totalMs += drawMs;
        if (drawMs > stats.maxMs) {
          stats.maxMs = drawMs;
        }
        stats.windowDraws += 1;
        stats.windowTotalMs += drawMs;
        if (drawMs > stats.windowMaxMs) {
          stats.windowMaxMs = drawMs;
        }

        window.__RAY_DRAW_STATS__ = {
          lastMs: Number(drawMs.toFixed(3)),
          avgMs: Number((stats.totalMs / stats.draws).toFixed(3)),
          maxMs: Number(stats.maxMs.toFixed(3)),
          draws: stats.draws,
        };
      } else {
        ctx.drawImage(bitmap, offsetX, offsetY, drawWidth, drawHeight);
      }

      if (exactBitmap && exactBitmap.width > 0) {
        lastDrawnFrameRef.current = clamped;
      }
    },
    [findNearestLoadedBitmap]
  );

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const stickyContainer = stickyRef.current;
    if (!canvas || !stickyContainer) return;

    const rect = stickyContainer.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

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
    ctxRef.current = ctx;
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";
    }

    const drawIndex = getEffectiveFrame(roundedFrameRef.current, nowMobile);
    lastDrawnFrameRef.current = -1;
    drawFrame(drawIndex);
  }, [drawFrame]);

  // Resize & retina DPR handling
  useEffect(() => {
    syncCanvasSize();

    const stickyContainer = stickyRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && stickyContainer
        ? new ResizeObserver(() => syncCanvasSize())
        : null;

    if (observer && stickyContainer) {
      observer.observe(stickyContainer);
    }

    window.addEventListener("resize", syncCanvasSize, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [syncCanvasSize]);

  // ScrollTrigger progress on 600vh wrapper (no pin) + single gsap.ticker frame easing loop
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const onFrameTick = () => {
      const current = easedFrameRef.current;
      const target = targetFrameRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.0005) {
        if (current !== target) {
          easedFrameRef.current = target;
          const settledRounded = Math.round(target);
          setScrollProgress(target / (FRAME_COUNT - 1), settledRounded);
          if (settledRounded !== roundedFrameRef.current) {
            roundedFrameRef.current = settledRounded;
            const drawIndex = getEffectiveFrame(
              settledRounded,
              isMobileRef.current
            );
            if (drawIndex !== lastDrawnFrameRef.current) {
              drawFrame(drawIndex);
            }
          }
        }
        return;
      }

      const next = current + diff * FRAME_EASE_FACTOR;
      easedFrameRef.current = next;

      const rounded = Math.round(next);
      setScrollProgress(next / (FRAME_COUNT - 1), rounded);

      if (rounded !== roundedFrameRef.current) {
        roundedFrameRef.current = rounded;
        const drawIndex = getEffectiveFrame(rounded, isMobileRef.current);
        if (drawIndex !== lastDrawnFrameRef.current) {
          drawFrame(drawIndex);
        }
      }
    };

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = Math.min(1, Math.max(0, self.progress));
          targetFrameRef.current = progress * (FRAME_COUNT - 1);
        },
      });

      heroTriggerRef.current = trigger;
      registerScrollTrigger(trigger);

      const initialProgress = Math.min(1, Math.max(0, trigger.progress));
      const initialTarget = initialProgress * (FRAME_COUNT - 1);
      targetFrameRef.current = initialTarget;
      easedFrameRef.current = initialTarget;
      roundedFrameRef.current = Math.round(initialTarget);
      setScrollProgress(initialProgress, roundedFrameRef.current);
      drawFrame(
        getEffectiveFrame(roundedFrameRef.current, isMobileRef.current)
      );
    }, sectionRef);

    gsap.ticker.add(onFrameTick);

    return () => {
      gsap.ticker.remove(onFrameTick);
      heroTriggerRef.current = null;
      registerScrollTrigger(null);
      ctx.revert();
    };
  }, [drawFrame, registerScrollTrigger, setScrollProgress]);

  // Optional hero snap-point auto-scroll: glide cleanly from one snap stop to the next on scroll input
  useEffect(() => {
    if (!autoSnapEnabled || !isReady) return;

    let cooldownUntil = 0;
    let touchStartY: number | null = null;

    const stepSnap = (direction: 1 | -1) => {
      const trigger = heroTriggerRef.current;
      const lenis = heroLenisRef.current;
      if (!trigger || !lenis) return;

      const span = trigger.end - trigger.start;
      if (span <= 0) return;

      const currentProgress = Math.min(
        1,
        Math.max(0, (window.scrollY - trigger.start) / span)
      );

      let targetY: number | null = null;
      if (direction > 0) {
        const nextChapter = chapters.find(
          (chapter) => chapter.snap > currentProgress + AUTO_SNAP_STOP_EPSILON
        );
        targetY = nextChapter
          ? trigger.start + span * nextChapter.snap
          : trigger.end + 4;
      } else {
        for (let i = chapters.length - 1; i >= 0; i -= 1) {
          if (chapters[i].snap < currentProgress - AUTO_SNAP_STOP_EPSILON) {
            targetY = trigger.start + span * chapters[i].snap;
            break;
          }
        }
        if (targetY === null && window.scrollY > trigger.start + 2) {
          targetY = trigger.start;
        }
      }

      if (targetY !== null) {
        cooldownUntil = performance.now() + AUTO_SNAP_COOLDOWN_MS;
        lenis.scrollTo(targetY, {
          duration: AUTO_SNAP_DURATION_S,
          easing: AUTO_SNAP_EASING,
        });
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      const trigger = heroTriggerRef.current;
      if (!trigger) return;

      // Free scroll takes over below the hero sequence
      if (window.scrollY >= trigger.end - 4) return;

      if (
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) &&
        Math.abs(event.deltaY) < AUTO_SNAP_WHEEL_THRESHOLD
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const now = performance.now();
      if (now < cooldownUntil) return;
      if (Math.abs(event.deltaY) < AUTO_SNAP_WHEEL_THRESHOLD) return;

      stepSnap(event.deltaY > 0 ? 1 : -1);
    };

    const onTouchStart = (event: TouchEvent) => {
      const trigger = heroTriggerRef.current;
      if (
        !trigger ||
        window.scrollY >= trigger.end - 4 ||
        event.touches.length !== 1
      ) {
        touchStartY = null;
        return;
      }
      touchStartY = event.touches[0].clientY;
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (touchStartY === null) return;
      const deltaY = touchStartY - event.changedTouches[0].clientY;
      touchStartY = null;

      const trigger = heroTriggerRef.current;
      if (!trigger || window.scrollY >= trigger.end - 4) return;
      if (performance.now() < cooldownUntil) return;
      if (Math.abs(deltaY) < AUTO_SNAP_TOUCH_THRESHOLD) return;

      stepSnap(deltaY > 0 ? 1 : -1);
    };

    window.addEventListener("wheel", onWheel, {
      passive: false,
      capture: true,
    });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [autoSnapEnabled, isReady]);

  // Refresh ScrollTrigger once pre-decoded frames are ready (Lenis handles scroll locking without scrollbar shift)
  useEffect(() => {
    if (!isReady) return;
    ScrollTrigger.refresh();
  }, [isReady]);

  // Pre-decode the first 150 frames before hiding preloader, then warm up the GPU canvas path
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const isCancelled = () => cancelled;

    const mobile = window.innerWidth < MOBILE_BREAKPOINT;
    isMobileRef.current = mobile;

    const initialLimit = Math.min(INITIAL_PRELOAD_COUNT, FRAME_COUNT);
    const initialIndices: number[] = [];
    for (let i = 0; i < initialLimit; i += 1) {
      initialIndices.push(i);
    }

    let completed = 0;
    const total = initialIndices.length;

    async function preloadInitialBitmaps() {
      await runPool(
        initialIndices,
        DECODE_CONCURRENCY,
        isCancelled,
        async (index) => {
          if (framesRef.current[index]) {
            completed += 1;
            if (!cancelled) {
              setLoadPercent(Math.round((completed / total) * 100));
            }
            return;
          }

          const bitmap = await decodeFrameBitmap(
            getFrameSrc(index),
            controller.signal
          );
          if (cancelled) {
            bitmap?.close();
            return;
          }

          if (bitmap) {
            framesRef.current[index] = bitmap;
          }

          completed += 1;
          setLoadPercent(Math.round((completed / total) * 100));
        }
      );

      if (cancelled) return;

      setLoadPercent(100);

      // Warm up Skia/GPU texture upload path while canvas is still hidden behind preloader
      for (const warmupIndex of GPU_WARMUP_FRAMES) {
        if (cancelled) return;
        drawFrame(warmupIndex, false);
        await nextAnimationFrame();
      }

      if (cancelled) return;

      const ctx = ctxRef.current;
      const { width: cw, height: ch } = sizeRef.current;
      if (ctx && cw > 0 && ch > 0) {
        ctx.clearRect(0, 0, cw, ch);
      }

      if (IS_PERF_LOG_ENABLED) {
        statsRef.current = {
          totalMs: 0,
          maxMs: 0,
          draws: 0,
          windowTotalMs: 0,
          windowMaxMs: 0,
          windowDraws: 0,
        };
      }

      lastDrawnFrameRef.current = -1;
      drawFrame(
        getEffectiveFrame(roundedFrameRef.current, isMobileRef.current),
        false
      );

      setIsReady(true);
    }

    void preloadInitialBitmaps();

    const framesSnapshot = framesRef.current;
    return () => {
      cancelled = true;
      controller.abort();
      for (let i = 0; i < framesSnapshot.length; i += 1) {
        framesSnapshot[i]?.close();
        framesSnapshot[i] = null;
      }
    };
  }, [drawFrame]);

  // Background-decode remaining frames (150-333) at concurrency 2, delayed >= 1.5s after preloader hides
  useEffect(() => {
    if (preloaderMounted) return;

    const controller = new AbortController();
    let cancelled = false;
    const isCancelled = () => cancelled;

    const step = isMobileRef.current ? 2 : 1;
    const remainingIndices: number[] = [];
    for (let i = INITIAL_PRELOAD_COUNT; i < FRAME_COUNT; i += step) {
      if (!framesRef.current[i]) {
        remainingIndices.push(i);
      }
    }
    if (
      isMobileRef.current &&
      FRAME_COUNT - 1 >= INITIAL_PRELOAD_COUNT &&
      remainingIndices[remainingIndices.length - 1] !== FRAME_COUNT - 1 &&
      !framesRef.current[FRAME_COUNT - 1]
    ) {
      remainingIndices.push(FRAME_COUNT - 1);
    }

    if (remainingIndices.length === 0) return;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      void runPool(
        remainingIndices,
        BACKGROUND_DECODE_CONCURRENCY,
        isCancelled,
        async (index) => {
          if (framesRef.current[index]) return;
          const bitmap = await decodeFrameBitmap(
            getFrameSrc(index),
            controller.signal
          );
          if (cancelled) {
            bitmap?.close();
            return;
          }
          if (bitmap) {
            framesRef.current[index] = bitmap;
          }
        }
      );
    }, BACKGROUND_START_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [preloaderMounted]);

  // Backfill remaining frames if resized from mobile up to desktop (after preloader has hidden)
  useEffect(() => {
    if (!needsDesktopBackfill || preloaderMounted) return;

    const controller = new AbortController();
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
      BACKGROUND_DECODE_CONCURRENCY,
      () => cancelled,
      async (index) => {
        if (framesRef.current[index]) return;
        const bitmap = await decodeFrameBitmap(
          getFrameSrc(index),
          controller.signal
        );
        if (cancelled) {
          bitmap?.close();
          return;
        }
        if (bitmap) {
          framesRef.current[index] = bitmap;
        }
      }
    );

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [needsDesktopBackfill, preloaderMounted]);

  // Remove preloader from DOM after fade-out completes
  useEffect(() => {
    if (!isReady) return;
    const timeout = window.setTimeout(() => {
      setPreloaderMounted(false);
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [isReady]);

  // Dev / opt-in perf logger: report average & worst drawImage time every 2s
  useEffect(() => {
    if (!IS_PERF_LOG_ENABLED) return;

    const intervalId = window.setInterval(() => {
      const stats = statsRef.current;
      if (stats.windowDraws === 0) return;

      const windowAvg = stats.windowTotalMs / stats.windowDraws;
      const windowWorst = stats.windowMaxMs;
      const overallAvg = stats.totalMs / stats.draws;
      const overallWorst = stats.maxMs;

      console.info(
        `[FrameCanvas perf] 2s avg: ${windowAvg.toFixed(3)}ms | 2s worst: ${windowWorst.toFixed(3)}ms (${stats.windowDraws} draws) | overall avg: ${overallAvg.toFixed(3)}ms | overall worst: ${overallWorst.toFixed(3)}ms`
      );

      stats.windowTotalMs = 0;
      stats.windowMaxMs = 0;
      stats.windowDraws = 0;
    }, PERF_LOG_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[600vh] w-full bg-neutral-950"
    >
      <div ref={stickyRef} className="sticky top-0 h-screen w-full overflow-hidden">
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
