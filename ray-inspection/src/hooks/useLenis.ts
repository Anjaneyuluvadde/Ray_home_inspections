"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface UseLenisOptions {
  /** Pause Lenis scrolling while true (for example, during initial frame preloading). */
  locked?: boolean;
  /** Optional callback invoked when the Lenis instance is created or destroyed. */
  onInstance?: (lenis: Lenis | null) => void;
}

export function useLenis(options: UseLenisOptions = {}) {
  const { locked = false, onInstance } = options;
  const lenisRef = useRef<Lenis | null>(null);
  const onInstanceRef = useRef(onInstance);

  useEffect(() => {
    onInstanceRef.current = onInstance;
  }, [onInstance]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.15,
      autoRaf: false,
      anchors: { duration: 1.4 },
    });

    lenisRef.current = lenis;
    onInstanceRef.current?.(lenis);

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      onInstanceRef.current?.(null);
      lenis.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(onTick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (locked) {
      lenis.stop();
    } else {
      lenis.start();
      lenis.resize();
      ScrollTrigger.refresh();
    }
  }, [locked]);

  return lenisRef;
}

