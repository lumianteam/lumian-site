import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The sudo studio symbol. Two transparent PNGs — black for the light theme,
 * white for the dark one — and CSS (`.logo-mark` in globals.css) shows the
 * one that matches <html data-theme>, so it never flashes the wrong colour.
 */
export default function LogoMark({
  className,
  size = 30,
  invert = false,
}: {
  className?: string;
  size?: number;
  /** for inverted surfaces (a light pill in the dark theme and vice versa) */
  invert?: boolean;
}) {
  return (
    <span
      className={cn(
        "logo-mark relative inline-block shrink-0",
        invert && "logo-mark--invert",
        className,
      )}
      style={{ width: size, height: size }}
      role="img"
      aria-label="sudo studio"
    >
      <Image
        src="/images/logo/sudo-white.png"
        alt=""
        fill
        sizes={`${size * 2}px`}
        className="logo-mark__dark object-contain"
        priority
      />
      <Image
        src="/images/logo/sudo-black.png"
        alt=""
        fill
        sizes={`${size * 2}px`}
        className="logo-mark__light object-contain"
        priority
      />
    </span>
  );
}
