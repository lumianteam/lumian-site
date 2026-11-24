"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

type Theme = "dark" | "light";

// The theme lives on <html data-theme>; the inline script in layout.tsx sets
// it before paint. This hook just mirrors that attribute.
function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => mo.disconnect();
}
const getTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    getTheme,
    () => "dark" as Theme,
  );
  const setTheme = (t: Theme) => {
    const root = document.documentElement;
    // a brief class lets colours cross-fade instead of snapping
    root.classList.add("theme-switching");
    root.dataset.theme = t;
    try {
      localStorage.setItem("theme", t);
    } catch {}
    window.setTimeout(() => root.classList.remove("theme-switching"), 450);
  };
  return {
    theme,
    setTheme,
    toggle: () => setTheme(theme === "dark" ? "light" : "dark"),
  };
}

/** Sun / moon switch — the icons swap with a little rotation. */
export default function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light" : "Dark"}
      className={cn(
        "theme-toggle relative z-20 grid h-9 w-9 place-items-center rounded-full border border-foreground/10 bg-foreground/[0.04] text-foreground transition-colors hover:bg-foreground/[0.08]",
        className,
      )}
      data-dark={dark}
    >
      {/* sun */}
      <svg
        className="theme-toggle__sun"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
      >
        <circle
          cx="12"
          cy="12"
          r="4.2"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      {/* moon */}
      <svg
        className="theme-toggle__moon"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
      >
        <path
          d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
