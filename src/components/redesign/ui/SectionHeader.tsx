import type { ReactNode } from "react";

/* The small label above a title: a pill with a teal dot.
   `mono` for code-like text such as "sudo = superuser do". */
export function Kicker({ children, mono = false, className = "" }: { children: ReactNode; mono?: boolean; className?: string }) {
  return (
    <span className={`rd-kicker${mono ? " is-mono" : ""} ${className}`.trim()} dir={mono ? "ltr" : undefined}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

/* Every section's heading: kicker, title, lead — one scale for the whole
   site (Persian titles run a step smaller; see .rd-h2 in redesign.css). */
export default function SectionHeader({
  kicker,
  title,
  lead,
  align = "center",
  className = "",
}: {
  kicker?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  align?: "center" | "start";
  className?: string;
}) {
  return (
    <header className={`rd-head is-${align} ${className}`.trim()}>
      {kicker && <Kicker>{kicker}</Kicker>}
      <h2 className="rd-h2">{title}</h2>
      {lead && <p className="rd-lead">{lead}</p>}
    </header>
  );
}
