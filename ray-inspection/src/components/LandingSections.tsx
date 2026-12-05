"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  brand,
  checklistsContent,
  ctaContent,
  equipmentContent,
  visionContent,
  whatWeCheckContent,
  whyInspectionContent,
} from "@/lib/content";
import { useScrollActions } from "@/lib/scroll-context";

type SectionTone = "dark" | "light";

const DARK_BG = "#09090b";
const LIGHT_BG = "#f3f2ee";

function SectionDivider({
  from,
  to,
}: {
  from: SectionTone;
  to: SectionTone;
}) {
  const fromHex = from === "dark" ? DARK_BG : LIGHT_BG;
  const toHex = to === "dark" ? DARK_BG : LIGHT_BG;

  return (
    <div
      aria-hidden="true"
      className="relative z-[1] flex h-6 w-full items-center justify-center"
      style={{
        background: `linear-gradient(180deg, ${fromHex} 0%, ${toHex} 100%)`,
      }}
    >
      <div className="relative flex w-full max-w-4xl items-center justify-center px-6">
        <div
          className="h-px w-full"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${brand.accentColor}66 50%, transparent 100%)`,
          }}
        />
        <span
          className="absolute h-2 w-2 rotate-45 rounded-[2px] shadow-[0_0_12px_rgba(245,179,1,0.65)]"
          style={{ backgroundColor: brand.accentColor }}
        />
      </div>
    </div>
  );
}

export default function LandingSections() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const checklistSectionRef = useRef<HTMLElement | null>(null);
  const checklistPinRef = useRef<HTMLDivElement | null>(null);
  const checklistTriggerRef = useRef<ScrollTrigger | null>(null);
  const checklistProgressRef = useRef<HTMLDivElement | null>(null);
  const desktopPanelRef = useRef<HTMLDivElement | null>(null);
  const mobilePanelRef = useRef<HTMLDivElement | null>(null);
  const mobilePillRailRef = useRef<HTMLDivElement | null>(null);
  const mobilePillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hasMountedChecklistRef = useRef<boolean>(false);

  const { scrollToY } = useScrollActions();
  const [activeChecklistIndex, setActiveChecklistIndex] = useState<number>(0);

  // Enquiry form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [propertyType, setPropertyType] = useState(ctaContent.propertyTypes[0]);
  const [area, setArea] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const activeChecklist =
    checklistsContent.items[activeChecklistIndex] ?? checklistsContent.items[0];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Scroll-driven sticky walkthrough for all 9 inspection checklists
      const checklistSection = checklistSectionRef.current;
      if (checklistSection) {
        const totalItems = checklistsContent.items.length;

        const trigger = ScrollTrigger.create({
          trigger: checklistSection,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));
            if (checklistProgressRef.current) {
              checklistProgressRef.current.style.transform = `scaleX(${p})`;
            }
            const nextIndex = Math.min(
              totalItems - 1,
              Math.floor(p * totalItems)
            );
            setActiveChecklistIndex((prev) =>
              prev === nextIndex ? prev : nextIndex
            );
          },
        });

        checklistTriggerRef.current = trigger;
      }

      if (reducedMotion) return;

      // 1. Why Inspection (Dark): bidirectional reveal + 3-card deck shuffle
      const mm = gsap.matchMedia();

      const whyTl = gsap.timeline({
        scrollTrigger: {
          trigger: "[data-sec='why']",
          start: "top 85%",
          end: "bottom 12%",
          toggleActions: "play reverse play reverse",
        },
      });
      whyTl
        .fromTo(
          "[data-why-text]",
          { opacity: 0, x: -36, filter: "blur(8px)" },
          {
            opacity: 1,
            x: 0,
            filter: "blur(0px)",
            duration: 0.75,
            ease: "power3.out",
          },
          0
        )
        .fromTo(
          "[data-why-img]",
          {
            opacity: 0,
            clipPath: "inset(12% 0% 12% 0% round 16px)",
            scale: 1.07,
          },
          {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0% round 16px)",
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
          },
          0.1
        );

      mm.add("(min-width: 640px)", () => {
        gsap.fromTo(
          "[data-why-pillar]",
          {
            opacity: 0,
            xPercent: (i) => (i === 0 ? 106 : i === 2 ? -106 : 0),
            y: (i) => (i === 0 ? -12 : i === 2 ? 12 : -4),
            rotate: (i) => (i === 0 ? -6 : i === 2 ? 7 : 2),
            scale: 0.94,
            zIndex: (i) => 3 - i,
          },
          {
            opacity: 1,
            xPercent: 0,
            y: 0,
            rotate: 0,
            scale: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "back.out(1.35)",
            scrollTrigger: {
              trigger: "[data-why-deck]",
              start: "top 88%",
              end: "bottom 12%",
              toggleActions: "play reverse play reverse",
            },
          }
        );
      });

      mm.add("(max-width: 639px)", () => {
        gsap.fromTo(
          "[data-why-pillar]",
          {
            opacity: 0,
            yPercent: (i) => (i === 0 ? 85 : i === 2 ? -85 : 0),
            rotate: (i) => (i === 0 ? -4 : i === 2 ? 4 : 1),
            scale: 0.94,
          },
          {
            opacity: 1,
            yPercent: 0,
            rotate: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "back.out(1.3)",
            scrollTrigger: {
              trigger: "[data-why-deck]",
              start: "top 88%",
              end: "bottom 12%",
              toggleActions: "play reverse play reverse",
            },
          }
        );
      });

      // 2. Inspection Checklists entrance (Soft light pinned section): bidirectional header + tabs + panel
      const checklistTl = gsap.timeline({
        scrollTrigger: {
          trigger: "[data-sec='checklists']",
          start: "top 85%",
          end: "bottom 12%",
          toggleActions: "play reverse play reverse",
        },
      });
      checklistTl
        .fromTo(
          "[data-checklist-head]",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
          },
          0
        )
        .fromTo(
          "[data-checklist-tab]",
          { opacity: 0, x: -20 },
          {
            opacity: 1,
            x: 0,
            duration: 0.4,
            stagger: 0.04,
            ease: "power3.out",
          },
          0.1
        )
        .fromTo(
          "[data-checklist-panel]",
          { opacity: 0, y: 26, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            ease: "power3.out",
          },
          0.16
        );

      // 3. Our Equipment (Dark section): bidirectional left/right sweep + scroll-linked left-right shuttle + thermal scanline
      const equipTl = gsap.timeline({
        scrollTrigger: {
          trigger: "[data-sec='equipment']",
          start: "top 85%",
          end: "bottom 12%",
          toggleActions: "play reverse play reverse",
        },
      });
      equipTl
        .fromTo(
          "[data-equip-head]",
          { opacity: 0, x: -24 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            ease: "power3.out",
          },
          0
        )
        .fromTo(
          "[data-equip-card]",
          {
            opacity: 0,
            x: (i) => (i === 0 ? -84 : i === 2 ? 84 : 0),
            y: (i) => (i === 1 ? 36 : 12),
            rotate: (i) => (i === 0 ? -2.5 : i === 2 ? 2.5 : 0),
            scale: 0.94,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotate: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
          },
          0.1
        )
        .fromTo(
          "[data-equip-scan]",
          { yPercent: -110, opacity: 0.85 },
          {
            yPercent: 220,
            opacity: 0,
            duration: 1.05,
            stagger: 0.16,
            ease: "power2.inOut",
          },
          0.25
        );

      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          "[data-equip-track]",
          { x: 42 },
          {
            x: -42,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-sec='equipment']",
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          }
        );
      });

      // 4. What We Check (Soft light section): bidirectional 6-card deck shuffle deal-out
      gsap.fromTo(
        "[data-check-head]",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-sec='check']",
            start: "top 85%",
            end: "bottom 12%",
            toggleActions: "play reverse play reverse",
          },
        }
      );

      mm.add("(min-width: 1024px)", () => {
        gsap.fromTo(
          "[data-check-card]",
          {
            opacity: 0,
            xPercent: (i) => (1 - (i % 3)) * 105,
            yPercent: (i) => (i < 3 ? 54 : -54),
            rotate: (i) => ((i % 3) - 1) * 7 + (i < 3 ? -2 : 3),
            scale: 0.9,
            zIndex: (i) => 6 - i,
          },
          {
            opacity: 1,
            xPercent: 0,
            yPercent: 0,
            rotate: 0,
            scale: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: "back.out(1.4)",
            scrollTrigger: {
              trigger: "[data-check-deck]",
              start: "top 86%",
              end: "bottom 12%",
              toggleActions: "play reverse play reverse",
            },
          }
        );
      });

      mm.add("(min-width: 640px) and (max-width: 1023px)", () => {
        gsap.fromTo(
          "[data-check-card]",
          {
            opacity: 0,
            xPercent: (i) => (i % 2 === 0 ? 54 : -54),
            yPercent: (i) => (1 - Math.floor(i / 2)) * 90,
            rotate: (i) => (i % 2 === 0 ? -5 : 5),
            scale: 0.92,
            zIndex: (i) => 6 - i,
          },
          {
            opacity: 1,
            xPercent: 0,
            yPercent: 0,
            rotate: 0,
            scale: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: "back.out(1.35)",
            scrollTrigger: {
              trigger: "[data-check-deck]",
              start: "top 86%",
              end: "bottom 12%",
              toggleActions: "play reverse play reverse",
            },
          }
        );
      });

      mm.add("(max-width: 639px)", () => {
        gsap.fromTo(
          "[data-check-card]",
          {
            opacity: 0,
            yPercent: (i) => (2.5 - i) * 35,
            rotate: (i) => (i % 2 === 0 ? -4 : 4),
            scale: 0.92,
            zIndex: (i) => 6 - i,
          },
          {
            opacity: 1,
            yPercent: 0,
            rotate: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.07,
            ease: "back.out(1.3)",
            scrollTrigger: {
              trigger: "[data-check-deck]",
              start: "top 88%",
              end: "bottom 12%",
              toggleActions: "play reverse play reverse",
            },
          }
        );
      });

      // 5. Our Vision (Dark section): bidirectional compass settle + 3-card vertical spread from center
      const visionTl = gsap.timeline({
        scrollTrigger: {
          trigger: "[data-sec='vision']",
          start: "top 85%",
          end: "bottom 12%",
          toggleActions: "play reverse play reverse",
        },
      });
      visionTl
        .fromTo(
          "[data-vision-img]",
          { opacity: 0, scale: 1.09, rotate: -3 },
          {
            opacity: 1,
            scale: 1,
            rotate: 0,
            duration: 0.9,
            ease: "power3.out",
          },
          0
        )
        .fromTo(
          "[data-vision-head]",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
          },
          0.08
        )
        .fromTo(
          "[data-vision-pillar]",
          {
            opacity: 0,
            yPercent: (i) => (i === 0 ? 105 : i === 2 ? -105 : 0),
            x: (i) => (i === 0 ? 16 : i === 2 ? -16 : 0),
            rotate: (i) => (i === 0 ? -5 : i === 2 ? 5 : 1.5),
            scale: (i) => (i === 1 ? 0.97 : 0.92),
            zIndex: (i) => 3 - i,
          },
          {
            opacity: 1,
            yPercent: 0,
            x: 0,
            rotate: 0,
            scale: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: "back.out(1.4)",
          },
          0.18
        );

      // 6. Final CTA (Soft light section): bidirectional opposing focal convergence
      const ctaTl = gsap.timeline({
        scrollTrigger: {
          trigger: "[data-sec='cta']",
          start: "top 85%",
          end: "bottom 12%",
          toggleActions: "play reverse play reverse",
        },
      });
      ctaTl
        .fromTo(
          "[data-cta-left]",
          { opacity: 0, x: -30, y: 16 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
          },
          0
        )
        .fromTo(
          "[data-cta-form]",
          { opacity: 0, x: 30, y: 20, scale: 0.97 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "power3.out",
          },
          0.1
        );
    }, rootRef);

    ScrollTrigger.refresh();

    return () => {
      checklistTriggerRef.current = null;
      ctx.revert();
    };
  }, []);

  // Animate checklist panel smoothly whenever scroll or click changes the active trade
  useEffect(() => {
    const pill = mobilePillRefs.current[activeChecklistIndex];
    const rail = mobilePillRailRef.current;
    if (pill && rail) {
      const targetLeft =
        pill.offsetLeft - rail.clientWidth / 2 + pill.clientWidth / 2;
      rail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }

    if (!hasMountedChecklistRef.current) {
      hasMountedChecklistRef.current = true;
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = [desktopPanelRef.current, mobilePanelRef.current].filter(
      (el): el is HTMLDivElement => el !== null
    );
    if (targets.length === 0) return;

    gsap.fromTo(
      targets,
      { opacity: 0, y: 14, filter: "blur(4px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.35,
        ease: "power3.out",
        clearProps: "transform,filter",
        overwrite: "auto",
      }
    );
  }, [activeChecklistIndex]);

  const handleSelectChecklist = useCallback(
    (index: number) => {
      const trigger = checklistTriggerRef.current;
      if (trigger) {
        const total = checklistsContent.items.length;
        const targetProgress = (index + 0.35) / total;
        const targetY =
          trigger.start + (trigger.end - trigger.start) * targetProgress;
        scrollToY(targetY);
        return;
      }
      setActiveChecklistIndex(index);
    },
    [scrollToY]
  );

  const handleCheckCardEnter = useCallback(
    (el: HTMLElement, index: number) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to(el, {
        y: -8,
        scale: 1.03,
        rotate: index % 2 === 0 ? -1.5 : 1.5,
        duration: 0.35,
        ease: "back.out(2.2)",
        overwrite: "auto",
      });
    },
    []
  );

  const handleCheckCardLeave = useCallback((el: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(el, {
      y: 0,
      scale: 1,
      rotate: 0,
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, []);

  const handleCheckCardClick = useCallback((el: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(el, {
      keyframes: [
        { scale: 0.94, rotate: -2, duration: 0.09 },
        { scale: 1.05, rotate: 2, duration: 0.16 },
        { scale: 1.02, rotate: 0, duration: 0.32 },
      ],
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
    });
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  };

  const whatsappQuery = encodeURIComponent(
    submitted
      ? `Hi ${brand.name}, I'd like to book an inspection.\nName: ${name}\nPhone: ${phone}\nProperty Type: ${propertyType}\nArea: ${area || "Hyderabad"}`
      : `Hi ${brand.name}, I'd like to book a building inspection.`
  );
  const whatsappUrl = `https://wa.me/${brand.whatsapp}?text=${whatsappQuery}`;
  const telUrl = `tel:${brand.phone.replace(/\s+/g, "")}`;

  return (
    <div ref={rootRef} className="relative z-10 overflow-x-clip">
      <SectionDivider from="dark" to="dark" />

      {/* 1. Why an inspection is essential — BLACK BG / WHITE TEXT */}
      <section data-sec="why" className="bg-[#09090b] text-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-12 sm:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div data-why-text className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5">
                <span
                  className="h-1.5 w-5 rounded-full"
                  style={{ backgroundColor: brand.accentColor }}
                />
                <p
                  className="font-mono text-xs uppercase tracking-[0.24em]"
                  style={{ color: brand.accentColor }}
                >
                  {whyInspectionContent.eyebrow}
                </p>
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {whyInspectionContent.title}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-neutral-300">
                {whyInspectionContent.lead}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                {whyInspectionContent.hyderabadContext}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div
                data-why-img
                className="overflow-hidden rounded-3xl border border-white/15 bg-neutral-900 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
              >
                <Image
                  src={whyInspectionContent.image}
                  alt="RAY Building Inspection Report clipboard"
                  width={whyInspectionContent.imageWidth}
                  height={whyInspectionContent.imageHeight}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div
            data-why-deck
            className="mt-12 grid gap-5 sm:grid-cols-3 sm:gap-6"
          >
            {whyInspectionContent.pillars.map((pillar, index) => (
              <div
                key={pillar.title}
                data-why-pillar
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-neutral-900/90 to-neutral-950 p-6 shadow-[0_12px_36px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F5B301]/50"
              >
                <div
                  className="absolute inset-x-0 top-0 h-0.5 opacity-60 transition-opacity group-hover:opacity-100"
                  style={{ backgroundColor: brand.accentColor }}
                />
                <span
                  className="inline-flex rounded-full bg-white/5 px-2.5 py-0.5 font-mono text-xs tracking-widest"
                  style={{ color: brand.accentColor }}
                >
                  0{index + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider from="dark" to="light" />

      {/* 2. Inspection Checklists (Scroll-driven through all 9 trades) — SOFT OFF-WHITE BG / BLACK TEXT */}
      <section
        id="checklists"
        ref={checklistSectionRef}
        data-sec="checklists"
        className="relative h-[420vh] bg-[#f3f2ee] text-neutral-950"
      >
        <div
          ref={checklistPinRef}
          className="sticky top-0 flex min-h-screen w-full flex-col justify-start overflow-hidden"
        >
          <div className="mx-auto w-full max-w-6xl px-6 pb-8 pt-24 sm:px-12 sm:pb-10 sm:pt-28">
            <div
              data-checklist-head
              className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
            >
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2.5">
                  <span
                    className="h-1.5 w-5 rounded-full"
                    style={{ backgroundColor: brand.accentColor }}
                  />
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-neutral-700">
                    {checklistsContent.eyebrow}
                  </p>
                </div>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                  {checklistsContent.title}
                </h2>
                <p className="mt-1.5 hidden text-sm leading-relaxed text-neutral-600 sm:block sm:text-base">
                  {checklistsContent.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-3 self-start rounded-full border border-black/10 bg-white/90 px-3.5 py-1.5 shadow-sm sm:self-end">
                <span className="font-mono text-xs font-semibold tracking-widest text-neutral-900">
                  {String(activeChecklistIndex + 1).padStart(2, "0")} /{" "}
                  {String(checklistsContent.items.length).padStart(2, "0")}
                </span>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-neutral-200">
                  <div
                    ref={checklistProgressRef}
                    className="h-full w-full origin-left scale-x-0"
                    style={{ backgroundColor: brand.accentColor }}
                  />
                </div>
              </div>
            </div>

            {/* Desktop vertical tabs + elevated white inspection card */}
            <div className="mt-5 hidden gap-8 md:grid md:grid-cols-[260px_1fr] lg:mt-7">
              <div
                role="tablist"
                aria-label="Inspection checklist categories"
                className="flex flex-col gap-1"
              >
                {checklistsContent.items.map((item, index) => {
                  const isActive = index === activeChecklistIndex;
                  return (
                    <button
                      key={item.id}
                      data-checklist-tab
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectChecklist(index)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-2 text-left text-sm transition-all ${
                        isActive
                          ? "border-neutral-950 bg-neutral-950 text-white shadow-[0_8px_20px_rgba(0,0,0,0.14)]"
                          : "border-transparent bg-white/60 text-neutral-700 hover:border-black/10 hover:bg-white hover:text-neutral-950"
                      }`}
                    >
                      <span className="font-medium">{item.label}</span>
                      <span
                        className="font-mono text-xs font-semibold"
                        style={
                          isActive ? { color: brand.accentColor } : undefined
                        }
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                data-checklist-panel
                role="tabpanel"
                className="overflow-hidden rounded-3xl border border-black/[0.08] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)] md:min-h-[640px] lg:min-h-[440px]"
              >
                <div
                  ref={desktopPanelRef}
                  className="grid h-full gap-6 lg:grid-cols-12"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 lg:col-span-5 lg:aspect-auto lg:min-h-[340px]">
                    <Image
                      src={activeChecklist.image}
                      alt={activeChecklist.title}
                      width={activeChecklist.width}
                      height={activeChecklist.height}
                      sizes="(max-width: 1024px) 100vw, 30vw"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-6 sm:p-8 lg:col-span-7">
                    <h3 className="text-2xl font-semibold text-neutral-950">
                      {activeChecklist.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                      {activeChecklist.summary}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {activeChecklist.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-3 text-sm leading-relaxed text-neutral-700"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: brand.accentColor }}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile horizontal pill rail + elevated white card */}
            <div className="mt-4 md:hidden">
              <div
                ref={mobilePillRailRef}
                className="flex gap-2 overflow-x-auto pb-2"
              >
                {checklistsContent.items.map((item, index) => {
                  const isActive = index === activeChecklistIndex;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        mobilePillRefs.current[index] = el;
                      }}
                      type="button"
                      onClick={() => handleSelectChecklist(index)}
                      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? "border-neutral-950 bg-neutral-950 text-[#F5B301] shadow-sm"
                          : "border-black/10 bg-white text-neutral-700"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div
                ref={mobilePanelRef}
                className="mt-3 min-h-[372px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_14px_34px_rgba(0,0,0,0.08)]"
              >
                <div className="relative h-36 w-full overflow-hidden bg-neutral-100">
                  <Image
                    src={activeChecklist.image}
                    alt={activeChecklist.title}
                    width={activeChecklist.width}
                    height={activeChecklist.height}
                    sizes="100vw"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-neutral-950">
                    {activeChecklist.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                    {activeChecklist.summary}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {activeChecklist.points.slice(0, 3).map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs leading-relaxed text-neutral-700"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: brand.accentColor }}
                        />
                        <span className="line-clamp-2">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider from="light" to="dark" />

      {/* 3. Our equipment — BLACK BG / WHITE TEXT */}
      <section
        id="equipment"
        data-sec="equipment"
        className="bg-[#09090b] text-white"
      >
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-12 sm:py-28">
          <div data-equip-head className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5">
              <span
                className="h-1.5 w-5 rounded-full"
                style={{ backgroundColor: brand.accentColor }}
              />
              <p
                className="font-mono text-xs uppercase tracking-[0.24em]"
                style={{ color: brand.accentColor }}
              >
                {equipmentContent.eyebrow}
              </p>
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {equipmentContent.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-300">
              {equipmentContent.subtitle}
            </p>
          </div>

          <div data-equip-track className="mt-12 grid gap-6 md:grid-cols-3">
            {equipmentContent.items.map((item) => (
              <article
                key={item.id}
                data-equip-card
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-neutral-900/90 to-neutral-950 shadow-[0_18px_45px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F5B301]/50"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={item.width}
                    height={item.height}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    data-equip-scan
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-12 opacity-0"
                    style={{
                      background: `linear-gradient(to bottom, transparent, ${brand.accentColor}55, transparent)`,
                    }}
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <span
                    className="inline-flex w-fit rounded-full border border-[#F5B301]/30 bg-[#F5B301]/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: brand.accentColor }}
                  >
                    {item.badge}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-white">
                    {item.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
                    {item.description}
                  </p>
                  <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-neutral-400">
                    {item.detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider from="dark" to="light" />

      {/* 4. What we check — SOFT OFF-WHITE BG / BLACK TEXT */}
      <section
        id="services"
        data-sec="check"
        className="bg-[#f3f2ee] text-neutral-950"
      >
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-12 sm:py-28">
          <div data-check-head className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5">
              <span
                className="h-1.5 w-5 rounded-full"
                style={{ backgroundColor: brand.accentColor }}
              />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-neutral-700">
                {whatWeCheckContent.eyebrow}
              </p>
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
              {whatWeCheckContent.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-600">
              {whatWeCheckContent.subtitle}
            </p>
          </div>

          <div
            data-check-deck
            className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {whatWeCheckContent.categories.map((category, index) => (
              <div key={category.title} data-check-card className="h-full">
                <div
                  onMouseEnter={(e) =>
                    handleCheckCardEnter(e.currentTarget, index)
                  }
                  onMouseLeave={(e) => handleCheckCardLeave(e.currentTarget)}
                  onClick={(e) => handleCheckCardClick(e.currentTarget)}
                  className="group relative h-full cursor-pointer overflow-hidden rounded-2xl border border-black/[0.07] bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition-[border-color,box-shadow] duration-300 hover:border-[#F5B301]/70 hover:shadow-[0_18px_42px_rgba(0,0,0,0.10)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex rounded-full bg-neutral-950 px-2.5 py-0.5 font-mono text-xs font-semibold tracking-widest text-[#F5B301]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="h-2 w-2 rounded-full opacity-75 transition-transform duration-300 group-hover:scale-125 group-hover:opacity-100"
                      style={{ backgroundColor: brand.accentColor }}
                    />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-neutral-950">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {category.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider from="light" to="dark" />

      {/* 5. Our vision — BLACK BG / WHITE TEXT */}
      <section data-sec="vision" className="bg-[#09090b] text-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-12 sm:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div
                data-vision-img
                className="overflow-hidden rounded-3xl border border-white/15 bg-neutral-900 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
              >
                <Image
                  src={visionContent.image}
                  alt="RAY Inspection Vision"
                  width={visionContent.imageWidth}
                  height={visionContent.imageHeight}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div data-vision-head>
                <div className="inline-flex items-center gap-2.5">
                  <span
                    className="h-1.5 w-5 rounded-full"
                    style={{ backgroundColor: brand.accentColor }}
                  />
                  <p
                    className="font-mono text-xs uppercase tracking-[0.24em]"
                    style={{ color: brand.accentColor }}
                  >
                    {visionContent.eyebrow}
                  </p>
                </div>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {visionContent.title}
                </h2>
              </div>

              <div className="mt-8 space-y-4">
                {visionContent.pillars.map((pillar, index) => (
                  <div
                    key={pillar.title}
                    data-vision-pillar
                    className="relative rounded-2xl border border-white/10 border-l-2 bg-gradient-to-r from-neutral-900/90 to-neutral-950 p-5 shadow-[0_14px_36px_rgba(0,0,0,0.45)] transition-colors hover:border-white/25"
                    style={{ borderLeftColor: brand.accentColor }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold text-white">
                        {pillar.title}
                      </h3>
                      <span
                        className="font-mono text-xs tracking-widest opacity-80"
                        style={{ color: brand.accentColor }}
                      >
                        0{index + 1}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider from="dark" to="light" />

      {/* 6. Final CTA — SOFT OFF-WHITE BG / BLACK TEXT (with dark obsidian booking card) */}
      <section
        id="contact"
        data-sec="cta"
        className="bg-[#f3f2ee] text-neutral-950"
      >
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-12 sm:py-28">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div
              data-cta-left
              className="flex flex-col justify-between lg:col-span-6"
            >
              <div>
                <div className="inline-flex items-center gap-2.5">
                  <span
                    className="h-1.5 w-5 rounded-full"
                    style={{ backgroundColor: brand.accentColor }}
                  />
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-neutral-700">
                    {ctaContent.eyebrow}
                  </p>
                </div>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                  {ctaContent.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-neutral-600">
                  {ctaContent.subtitle}
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={telUrl}
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-medium text-neutral-950 shadow-sm transition-all hover:border-black/30 hover:shadow-md"
                  >
                    <span className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                      Call
                    </span>
                    <span>{brand.phone}</span>
                  </a>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-neutral-950 shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98]"
                    style={{ backgroundColor: brand.accentColor }}
                  >
                    WhatsApp Us
                  </a>
                </div>

                <p className="font-mono text-xs text-neutral-500">
                  Service Coverage: Hyderabad · Vijayawada · Visakhapatnam
                </p>
              </div>
            </div>

            <div
              id="book"
              data-cta-form
              className="rounded-3xl border border-black/10 bg-neutral-950 p-6 text-white shadow-[0_24px_60px_rgba(0,0,0,0.18)] sm:p-8 lg:col-span-6"
            >
              <h3 className="text-xl font-semibold text-white">
                Book an inspection
              </h3>
              <p className="mt-1 text-sm text-neutral-400">
                Share your property details and our inspection team will reach
                out.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-2xl border border-white/15 bg-neutral-900/80 p-6">
                  <p
                    className="font-mono text-xs uppercase tracking-[0.2em]"
                    style={{ color: brand.accentColor }}
                  >
                    Enquiry Ready
                  </p>
                  <p className="mt-2 text-base font-medium text-white">
                    Thank you, {name}.
                  </p>
                  <p className="mt-1 text-sm text-neutral-300">
                    Your details ({propertyType}
                    {area ? ` · ${area}` : ""}) are ready. Send directly on
                    WhatsApp or call {brand.phone} to confirm your slot.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full px-5 py-2.5 text-sm font-semibold text-neutral-950"
                      style={{ backgroundColor: brand.accentColor }}
                    >
                      Send via WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-full border border-white/15 px-4 py-2.5 text-sm text-neutral-300 hover:border-white/30 hover:text-white"
                    >
                      Edit details
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-medium uppercase tracking-wider text-neutral-400"
                    >
                      Name
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#F5B301]/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-xs font-medium uppercase tracking-wider text-neutral-400"
                    >
                      Phone
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#F5B301]/60 focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-property-type"
                        className="block text-xs font-medium uppercase tracking-wider text-neutral-400"
                      >
                        Property Type
                      </label>
                      <select
                        id="enquiry-property-type"
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-2.5 text-sm text-white focus:border-[#F5B301]/60 focus:outline-none"
                      >
                        {ctaContent.propertyTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-area"
                        className="block text-xs font-medium uppercase tracking-wider text-neutral-400"
                      >
                        Area
                      </label>
                      <input
                        id="enquiry-area"
                        type="text"
                        list="ray-area-suggestions"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="e.g. Kokapet, Tellapur"
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#F5B301]/60 focus:outline-none"
                      />
                      <datalist id="ray-area-suggestions">
                        {ctaContent.areaSuggestions.map((suggestion) => (
                          <option key={suggestion} value={suggestion} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-2 w-full cursor-pointer rounded-full px-5 py-3 text-sm font-semibold text-neutral-950 transition-transform hover:scale-[1.01] active:scale-[0.99]"
                    style={{ backgroundColor: brand.accentColor }}
                  >
                    Book an inspection
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#f3f2ee] px-6 pb-8 pt-2 text-neutral-600 sm:px-12">
        <div
          className="mx-auto mb-6 h-px max-w-6xl"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.12) 50%, transparent 100%)",
          }}
        />
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 text-xs sm:flex-row sm:items-center">
          <span>
            {brand.name} — {brand.descriptor}
          </span>
          <span>Call {brand.phone}</span>
        </div>
      </footer>
    </div>
  );
}
