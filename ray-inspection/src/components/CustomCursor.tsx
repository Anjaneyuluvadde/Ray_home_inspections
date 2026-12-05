"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { brand } from "@/lib/content";

const INTERACTIVE_SELECTOR =
  'a, button, [role="tab"], [role="button"], input, select, textarea, label[for]';

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const pointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluate = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };

    evaluate();
    pointerQuery.addEventListener("change", evaluate);
    motionQuery.addEventListener("change", evaluate);

    return () => {
      pointerQuery.removeEventListener("change", evaluate);
      motionQuery.removeEventListener("change", evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    gsap.set(cursor, {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      scale: 1,
    });

    const xTo = gsap.quickTo(cursor, "x", {
      duration: 0.32,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(cursor, "y", {
      duration: 0.32,
      ease: "power3.out",
    });

    let isVisible = false;
    let isHoveringInteractive = false;

    const onMouseMove = (event: MouseEvent) => {
      if (!isVisible) {
        isVisible = true;
        gsap.to(cursor, {
          opacity: 1,
          duration: 0.22,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      xTo(event.clientX);
      yTo(event.clientY);
    };

    const onMouseOver = (event: MouseEvent) => {
      const target = event.target;
      const interactive =
        target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));

      if (interactive !== isHoveringInteractive) {
        isHoveringInteractive = interactive;
        gsap.to(cursor, {
          scale: interactive ? 2.15 : 1,
          borderColor: interactive
            ? brand.accentColor
            : "rgba(255, 255, 255, 0.55)",
          backgroundColor: interactive
            ? "rgba(245, 179, 1, 0.12)"
            : "transparent",
          duration: 0.3,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const onMouseDown = () => {
      gsap.to(cursor, {
        scale: isHoveringInteractive ? 1.85 : 0.85,
        duration: 0.15,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const onMouseUp = () => {
      gsap.to(cursor, {
        scale: isHoveringInteractive ? 2.15 : 1,
        duration: 0.25,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const onMouseLeave = () => {
      isVisible = false;
      gsap.to(cursor, {
        opacity: 0,
        duration: 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave, {
      passive: true,
    });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      gsap.killTweensOf(cursor);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[45] hidden h-6 w-6 rounded-full border border-white/55 md:block"
    />
  );
}
