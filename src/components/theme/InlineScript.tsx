"use client";

/**
 * An inline script that runs during HTML parsing (before first paint).
 * On the client React would warn about rendering a <script>, so the type
 * flips to text/plain there; suppressHydrationWarning accepts the mismatch.
 * Pattern from the Next.js "preventing flash before hydration" guide.
 */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
