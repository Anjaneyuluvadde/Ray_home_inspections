"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type Lenis from "lenis";
import type { ScrollTrigger } from "gsap/ScrollTrigger";

export interface ScrollState {
  progress: number;
  currentFrame: number;
}

type Listener = () => void;

interface ScrollContextValue {
  subscribe: (listener: Listener) => () => void;
  getSnapshot: () => ScrollState;
  getServerSnapshot: () => ScrollState;
  setScrollProgress: (progress: number, currentFrame: number) => void;
  registerScrollTrigger: (trigger: ScrollTrigger | null) => void;
  registerLenis: (lenis: Lenis | null) => void;
  scrollToProgress: (progress: number, duration?: number) => void;
  scrollToY: (y: number, duration?: number) => void;
  autoSnapEnabled: boolean;
  setAutoSnapEnabled: (enabled: boolean) => void;
}

const INITIAL_STATE: ScrollState = {
  progress: 0,
  currentFrame: 0,
};

const ScrollContext = createContext<ScrollContextValue | null>(null);

export function ScrollProgressProvider({ children }: { children: ReactNode }) {
  const stateRef = useRef<ScrollState>(INITIAL_STATE);
  const listenersRef = useRef<Set<Listener>>(new Set());
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [autoSnapEnabled, setAutoSnapEnabled] = useState<boolean>(true);

  const subscribe = useCallback((listener: Listener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const getSnapshot = useCallback(() => stateRef.current, []);
  const getServerSnapshot = useCallback(() => INITIAL_STATE, []);

  const setScrollProgress = useCallback(
    (progress: number, currentFrame: number) => {
      const prev = stateRef.current;
      if (prev.progress === progress && prev.currentFrame === currentFrame) {
        return;
      }
      stateRef.current = { progress, currentFrame };
      listenersRef.current.forEach((listener) => listener());
    },
    []
  );

  const registerScrollTrigger = useCallback(
    (trigger: ScrollTrigger | null) => {
      triggerRef.current = trigger;
    },
    []
  );

  const registerLenis = useCallback((lenis: Lenis | null) => {
    lenisRef.current = lenis;
  }, []);

  const scrollToY = useCallback((y: number, duration = 1.2) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration });
      return;
    }
    window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  const scrollToProgress = useCallback(
    (targetProgress: number, duration = 1.2) => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const clamped = Math.min(1, Math.max(0, targetProgress));
      const scrollY = trigger.start + (trigger.end - trigger.start) * clamped;
      scrollToY(scrollY, duration);
    },
    [scrollToY]
  );

  const value = useMemo<ScrollContextValue>(
    () => ({
      subscribe,
      getSnapshot,
      getServerSnapshot,
      setScrollProgress,
      registerScrollTrigger,
      registerLenis,
      scrollToProgress,
      scrollToY,
      autoSnapEnabled,
      setAutoSnapEnabled,
    }),
    [
      subscribe,
      getSnapshot,
      getServerSnapshot,
      setScrollProgress,
      registerScrollTrigger,
      registerLenis,
      scrollToProgress,
      scrollToY,
      autoSnapEnabled,
    ]
  );

  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  );
}

function useRequiredScrollContext(): ScrollContextValue {
  const ctx = useContext(ScrollContext);
  if (!ctx) {
    throw new Error(
      "useScrollProgress/useScrollActions must be used within ScrollProgressProvider"
    );
  }
  return ctx;
}

export function useScrollProgress(): ScrollState & {
  scrollToProgress: (progress: number) => void;
} {
  const ctx = useRequiredScrollContext();
  const state = useSyncExternalStore(
    ctx.subscribe,
    ctx.getSnapshot,
    ctx.getServerSnapshot
  );

  return {
    progress: state.progress,
    currentFrame: state.currentFrame,
    scrollToProgress: ctx.scrollToProgress,
  };
}

export function useScrollActions() {
  const ctx = useRequiredScrollContext();
  return useMemo(
    () => ({
      setScrollProgress: ctx.setScrollProgress,
      registerScrollTrigger: ctx.registerScrollTrigger,
      registerLenis: ctx.registerLenis,
      scrollToProgress: ctx.scrollToProgress,
      scrollToY: ctx.scrollToY,
      autoSnapEnabled: ctx.autoSnapEnabled,
      setAutoSnapEnabled: ctx.setAutoSnapEnabled,
    }),
    [
      ctx.setScrollProgress,
      ctx.registerScrollTrigger,
      ctx.registerLenis,
      ctx.scrollToProgress,
      ctx.scrollToY,
      ctx.autoSnapEnabled,
      ctx.setAutoSnapEnabled,
    ]
  );
}

export function useScrollStore() {
  const ctx = useRequiredScrollContext();
  return useMemo(
    () => ({
      subscribe: ctx.subscribe,
      getSnapshot: ctx.getSnapshot,
    }),
    [ctx.subscribe, ctx.getSnapshot]
  );
}

