"use client";

import { useEffect, useState } from "react";
import ResizableNavbar from "@/components/nav/ResizableNavbar";

/** The shared site navbar; light-on-dark while it floats over a black hero. */
export default function NavOverHero() {
  const [top, setTop] = useState(true);
  useEffect(() => {
    const onScroll = () => setTop(window.scrollY <= 80); // the navbar condenses past 80px
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={top ? "fa-nav-dark" : undefined}>
      <ResizableNavbar />
    </div>
  );
}
