"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import SpotlightPanel from "@/components/ui/SpotlightPanel";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const members = [
    {
    name: "Aref Pourhashemi",
    initials: "AP",
    image: "/images/team/aref-pourhashemi.png",
  },
  {
    name: "Arefe Mousavi",
    initials: "AM",
    image: "/images/team/arefe-mousavi.png",
  },
    {
    name: "Mehran Hatami",
    initials: "MH",
    image: "/images/team/mehran-hatami.png",
  },
  {
    name: "Shirin Mohebi",
    initials: "SM",
    image: "/images/team/shirin-mohebi.png",
  },
  {
    name: "Mahdie Saffar",
    initials: "MS",
    image: "/images/team/mahdie-saffar.png",
  },
  { name: "Reyhane Firouzi", initials: "RF" },
];

export default function TeamRoster() {
  const { t } = useLang();
  const tp = t.teamPage;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // intro: eyebrow → title → lead, rising out of a soft blur
        gsap.fromTo(
          "[data-intro]",
          { opacity: 0, y: 26, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1,
            ease: "expo.out",
            stagger: 0.09,
            delay: 0.1,
            clearProps: "filter",
          },
        );

        // cards ride in as rows enter the viewport; each portrait then opens
        // like a shutter, its photo settling from a slight zoom
        ScrollTrigger.batch("[data-roster-card]", {
          start: "top 88%",
          once: true,
          onEnter: (cards) => {
            gsap.fromTo(
              cards,
              { opacity: 0, y: 46, scale: 0.97 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 1,
                ease: "expo.out",
                stagger: 0.1,
                clearProps: "transform",
              },
            );
            cards.forEach((card, i) => {
              const portrait = card.querySelector("[data-portrait]");
              const img = card.querySelector("[data-portrait] img");
              if (portrait) {
                gsap.fromTo(
                  portrait,
                  { clipPath: "inset(100% 0% 0% 0% round 16px)" },
                  {
                    clipPath: "inset(0% 0% 0% 0% round 16px)",
                    duration: 1.1,
                    ease: "expo.inOut",
                    delay: 0.15 + i * 0.1,
                    clearProps: "clipPath",
                  },
                );
              }
              if (img) {
                gsap.fromTo(
                  img,
                  { scale: 1.3 },
                  {
                    scale: 1,
                    duration: 1.4,
                    ease: "expo.out",
                    delay: 0.2 + i * 0.1,
                    clearProps: "transform",
                  },
                );
              }
            });
          },
        });

        gsap.fromTo(
          "[data-roster-actions] > *",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "expo.out",
            stagger: 0.08,
            clearProps: "transform",
            scrollTrigger: {
              trigger: "[data-roster-actions]",
              start: "top 92%",
              once: true,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-6 pt-36 pb-24 sm:pt-44">
      <div className="mx-auto max-w-3xl text-center">
        <span className="eyebrow-pill" data-rv data-intro>
          <span className="eyebrow-pill__dot" />
          {tp.eyebrow}
        </span>
        <h1
          className="display-title mt-6 text-4xl sm:text-5xl"
          data-rv
          data-intro
        >
          {tp.title}
        </h1>
        <p
          className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted"
          data-rv
          data-intro
        >
          {tp.lead}
        </p>
      </div>

      <div className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
        {members.map((m, i) => (
          <div key={m.name} className="flex" data-rv data-roster-card>
            <SpotlightPanel className="roster-card flex w-full items-start gap-4 p-5 sm:p-6">
              <span className="roster-card__index" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                data-portrait
                className="roster-card__portrait relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-foreground/10 bg-surface-2 font-[var(--font-display)] text-lg font-bold text-foreground sm:h-24 sm:w-24"
              >
                {m.image ? (
                  <Image
                    src={m.image}
                    alt={m.name}
                    fill
                    sizes="(max-width: 640px) 80px, 96px"
                    className="object-cover"
                  />
                ) : (
                  <span className="bg-gradient-to-br from-[#ffc27a] to-[#ff7a3d] bg-clip-text text-transparent">
                    {m.initials}
                  </span>
                )}
              </span>
              <div className="relative min-w-0 pe-6">
                <h3 className="text-base font-semibold text-foreground">
                  <span className="roster-card__name">{m.name}</span>
                </h3>
                <p className="mt-1 text-sm font-medium text-amber-ink">
                  {t.team.roles[i]}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {tp.bios[i]}
                </p>
              </div>
            </SpotlightPanel>
          </div>
        ))}
      </div>

      <div
        className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-3"
        data-roster-actions
      >
        <a href="mailto:lumian.team@gmail.com" className="btn-primary" data-rv>
          {t.cta.primary}
        </a>
        <Link href="/" className="btn-ghost" data-rv>
          {tp.back}
        </Link>
      </div>
    </section>
  );
}
