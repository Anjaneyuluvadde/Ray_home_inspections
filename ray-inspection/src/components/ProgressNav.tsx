"use client";

import { useEffect, useState } from "react";
import { brand, chapters } from "@/lib/content";
import { useScrollActions, useScrollStore } from "@/lib/scroll-context";

function getChapterIndex(progress: number): number {
  if (progress <= 0) return 0;
  for (let i = 0; i < chapters.length; i += 1) {
    const ch = chapters[i];
    const isLast = i === chapters.length - 1;
    if (
      progress >= ch.start &&
      (isLast ? progress <= ch.end : progress < ch.end)
    ) {
      return i;
    }
  }
  return chapters.length - 1;
}

export default function ProgressNav() {
  const { subscribe, getSnapshot } = useScrollStore();
  const { scrollToProgress, autoSnapEnabled, setAutoSnapEnabled } =
    useScrollActions();

  const [navState, setNavState] = useState<{
    activeIndex: number;
    visible: boolean;
  }>({
    activeIndex: 0,
    visible: true,
  });

  useEffect(() => {
    const sync = () => {
      const { progress } = getSnapshot();
      const activeIndex = getChapterIndex(progress);
      const visible = progress < 0.995;

      setNavState((prev) =>
        prev.activeIndex === activeIndex && prev.visible === visible
          ? prev
          : { activeIndex, visible }
      );
    };

    sync();
    return subscribe(sync);
  }, [getSnapshot, subscribe]);

  return (
    <>
      <nav
        aria-label="Hero chapter navigation"
        aria-hidden={!navState.visible}
        className={`fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 transition-opacity duration-300 sm:flex ${
          navState.visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {chapters.map((chapter, index) => {
          const isActive = index === navState.activeIndex;
          return (
            <button
              key={chapter.id}
              type="button"
              tabIndex={navState.visible ? 0 : -1}
              aria-label={`Jump to ${chapter.label}`}
              aria-current={isActive ? "step" : undefined}
              onClick={() => scrollToProgress(chapter.snap)}
              className="group flex cursor-pointer items-center gap-2.5 py-0.5 focus:outline-none"
            >
              <span
                className={`rounded-full border border-white/10 bg-neutral-950/90 px-2.5 py-0.5 text-[11px] font-medium tracking-wider transition-opacity duration-200 ${
                  isActive
                    ? "text-white opacity-100"
                    : "text-neutral-300 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                }`}
              >
                {chapter.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-200 ${
                  isActive
                    ? "h-2.5 w-2.5 ring-4 ring-white/10"
                    : "h-2 w-2 bg-white/40 group-hover:scale-125 group-hover:bg-white/80"
                }`}
                style={
                  isActive ? { backgroundColor: brand.accentColor } : undefined
                }
              />
            </button>
          );
        })}

        <button
          type="button"
          tabIndex={navState.visible ? 0 : -1}
          aria-pressed={autoSnapEnabled}
          onClick={() => setAutoSnapEnabled(!autoSnapEnabled)}
          className="mt-2 flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-neutral-950/90 px-3 py-1.5 text-[11px] font-medium tracking-wide text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: autoSnapEnabled ? brand.accentColor : "#737373",
            }}
          />
          <span>Auto-Snap: {autoSnapEnabled ? "On" : "Off"}</span>
        </button>
      </nav>

      {/* Mobile Auto-Snap toggle pill while hero is visible */}
      <div
        aria-hidden={!navState.visible}
        className={`fixed bottom-5 left-4 z-30 transition-opacity duration-300 sm:hidden ${
          navState.visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={navState.visible ? 0 : -1}
          aria-pressed={autoSnapEnabled}
          onClick={() => setAutoSnapEnabled(!autoSnapEnabled)}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-neutral-950/90 px-3 py-2 text-[11px] font-medium tracking-wide text-neutral-200"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: autoSnapEnabled ? brand.accentColor : "#737373",
            }}
          />
          <span>Auto-Snap: {autoSnapEnabled ? "On" : "Off"}</span>
        </button>
      </div>
    </>
  );
}
