import Link from "next/link";
import type { ReactNode, Ref } from "react";

/* The one button of the redesign. Same height, radius and type everywhere;
   styles live in redesign.css (.rd-btn).
   - variant: "primary" (ink in light theme, glossy teal in dark theme and on
     dark surfaces), "secondary" (quiet), "accent" (a project's own colour,
     from --btn-accent / --btn-on on an ancestor)
   - size: "md" (48px, default) or "sm" (40px)
   Internal paths render a Next <Link>, other hrefs an <a>, no href a <button>. */
type Props = {
  children: ReactNode;
  variant?: "primary" | "secondary" | "accent";
  size?: "md" | "sm";
  href?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  className?: string;
  ariaLabel?: string;
  ref?: Ref<HTMLAnchorElement & HTMLButtonElement>;
};

export default function Button({ children, variant = "primary", size = "md", href, external, onClick, className = "", ariaLabel, ref }: Props) {
  const cls = `rd-btn rd-btn--${variant} rd-btn--${size} ${className}`.trim();
  if (href && !external && (href.startsWith("/") || href.startsWith("#")))
    return (
      <Link ref={ref} className={cls} href={href} onClick={onClick} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  if (href)
    return (
      <a ref={ref} className={cls} href={href} onClick={onClick} aria-label={ariaLabel} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  return (
    <button ref={ref} type="button" className={cls} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
