"use client";

/* Small shared pieces for the project pages: device frames and magnetic hover. */
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import "../ui/phone.css";

export const reducedMotion = () =>
  typeof window !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const isDark = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return (
    0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) <
    140
  );
};

/** A modern phone: metal frame, side buttons, status bar with the Dynamic
    Island, the real mobile screenshot, and a home indicator. Its height
    follows the screenshot, so nothing is cropped. */
export function Phone({
  src,
  alt,
  className = "",
  eager = false,
  bar = "#ffffff",
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  bar?: string;
}) {
  const dark = isDark(bar);
  return (
    <div
      className={`gv-phone ${className}`}
      style={{ "--bar": bar } as React.CSSProperties}
    >
      <div className="gv-phone__body">
        <i className="gv-phone__key gv-phone__key--action" aria-hidden="true" />
        <i className="gv-phone__key gv-phone__key--up" aria-hidden="true" />
        <i className="gv-phone__key gv-phone__key--down" aria-hidden="true" />
        <i className="gv-phone__key gv-phone__key--power" aria-hidden="true" />
        <div className="gv-phone__screen">
          <div
            className={`gv-phone__status${dark ? " is-dark" : ""}`}
            aria-hidden="true"
          >
            <span>9:41</span>
            <i className="gv-phone__island" />
            <svg viewBox="0 0 54 12">
              <path d="M1 9h2v2H1zM5 7h2v4H5zM9 5h2v6H9zM13 3h2v8h-2z" />
              <path d="M25 4.2a7 7 0 0 1 9 0l-1 1.1a5.5 5.5 0 0 0-7 0zM27.2 6.6a3.8 3.8 0 0 1 4.6 0L30.7 7.7a2.3 2.3 0 0 0-2.4 0zM29.5 9.8l1.2-1.2-1.2-1.2-1.2 1.2z" />
              <rect
                x="38.5"
                y="2.5"
                width="12"
                height="7"
                rx="2"
                fill="none"
                stroke="currentColor"
              />
              <rect x="40" y="4" width="8" height="4" rx="1" />
              <path d="M51.6 5h.9v2h-.9z" />
            </svg>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
          <i className="gv-phone__home" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/** Browser chrome: three dots and an address pill. */
export function BrowserBar({ url }: { url?: string }) {
  return (
    <div className="gv-bar" aria-hidden="true">
      <span className="gv-bar__dots">
        <i />
        <i />
        <i />
      </span>
      {url && (
        <span className="gv-bar__url" dir="ltr">
          {url.replace(/^https?:\/\//, "")}
        </span>
      )}
    </div>
  );
}

/** Element drifts a little toward the pointer (fine pointers only). */
export function useMagnetic<T extends HTMLElement>(strength = 0.3) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !matchMedia("(hover: hover) and (pointer: fine)").matches ||
      reducedMotion()
    )
      return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      gsap.to(el, { x, y, duration: 0.5, ease: "power3.out" });
    };
    const leave = () =>
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)" });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return ref;
}
