"use client";

/* The opening screen: the two halves of the S fly in and lock together,
   the cyan pixel drops in, "sudo studio" appears — then the screen lifts
   away. Shown once per visit (sessionStorage), on the first full page load
   only; later navigations never see it. The overlay is in the server HTML
   so nothing flashes before it, and it removes itself even if script fails
   (see loader.css). */
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MARK } from "@/components/redesign/BoxMark";
import "./loader.css";

gsap.registerPlugin(useGSAP);

export const LOADER_KEY = "sudo-loaded";

export default function SiteLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const done = () => {
        sessionStorage.setItem(LOADER_KEY, "1");
        setGone(true);
      };
      /* already seen this visit (the inline script hid it), or opened in a
         background tab (nobody would see it, and animations pause there):
         nothing to play */
      if (document.documentElement.classList.contains("loader-seen") || document.hidden) return done();

      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.to(el, { opacity: 0, duration: 0.4, delay: 0.3, onComplete: done });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.set(".sl-top", { x: -46, y: -30, rotate: -18, opacity: 0, transformOrigin: "50% 50%" })
        .set(".sl-bottom", { x: 46, y: 30, rotate: -18, opacity: 0, transformOrigin: "50% 50%" })
        .set(".sl-pixel", { y: -90, opacity: 0, transformOrigin: "50% 100%" })
        .set(".sl-word span", { y: 12, opacity: 0 })
        .set(".sl-inner", { opacity: 1 })
        .to(".sl-top", { x: 0, y: 0, rotate: 0, opacity: 1, duration: 0.7, ease: "back.out(1.6)" })
        .to(".sl-bottom", { x: 0, y: 0, rotate: 0, opacity: 1, duration: 0.7, ease: "back.out(1.6)" }, "<0.08")
        .to(".sl-pixel", { y: 0, opacity: 1, duration: 0.6, ease: "bounce.out" }, "-=0.15")
        .to(".sl-pixel", { scaleY: 0.7, scaleX: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, "-=0.2")
        .to(".sl-word span", { y: 0, opacity: 1, stagger: 0.04, duration: 0.35 }, "-=0.3")
        .to({}, { duration: 0.35 });

      /* lift away once the page has loaded (and the intro has played) */
      const lift = () =>
        tl.then(() =>
          gsap
            .timeline({ onComplete: done })
            .to(".sl-inner", { y: -24, opacity: 0, duration: 0.35, ease: "power2.in" })
            .to(el, { yPercent: -100, duration: 0.75, ease: "power4.inOut" }, "-=0.1"),
        );
      if (document.readyState === "complete") lift();
      else addEventListener("load", lift, { once: true });
    },
    { scope: root },
  );

  if (gone) return null;
  return (
    <div ref={root} className="sl" role="status" aria-label="در حال بارگذاری sudo studio">
      <div className="sl-inner">
        <svg className="sl-mark" width="120" height="120" viewBox="0 0 112 112" aria-hidden="true">
          <path className="sl-top" d={MARK.top} fill="currentColor" />
          <path className="sl-bottom" d={MARK.bottom} fill="currentColor" />
          <path className="sl-pixel" d={MARK.pixel} fill={MARK.cyan} />
        </svg>
        <div className="sl-word" dir="ltr" aria-hidden="true">
          {"sudo studio".split("").map((ch, i) => (
            <span key={i}>{ch === " " ? " " : ch}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
