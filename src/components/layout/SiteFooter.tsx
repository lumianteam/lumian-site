"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/i18n/LanguageProvider";
import LogoMark from "@/components/ui/LogoMark";
import FaFooter from "@/components/fa/FaFooter";

export default function SiteFooter() {
  const { lang } = useLang();
  return lang === "fa" ? <FaFooter /> : <EnFooter />;
}

function EnFooter() {
  const { t } = useLang();
  const f = t.footer;

  const columns = [
    {
      heading: f.services,
      links: [
        { label: f.links.web, href: "/#services" },
        { label: f.links.data, href: "/#services" },
        { label: f.links.scraping, href: "/#services" },
        { label: f.links.automation, href: "/#services" },
      ],
    },
    {
      heading: f.studio,
      links: [
        { label: f.links.work, href: "/works" },
        { label: f.links.team, href: "/#team" },
        { label: f.links.contact, href: "/#contact" },
      ],
    },
    {
      heading: f.legal,
      links: [
        { label: f.links.terms, href: "/#" },
        { label: f.links.privacy, href: "/#" },
      ],
    },
  ];

  return (
    <footer className="relative isolate overflow-hidden pt-12 sm:pt-40">
      {/* glowing ridge artwork — full width, natural aspect, anchored bottom.
          Masked rather than covered, so the page backdrop runs straight
          through the footer instead of stopping at its top edge. */}
      <Image
        src="/images/footer.webp"
        alt=""
        aria-hidden
        width={2560}
        height={550}
        sizes="100vw"
        className="footer-ridge pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-auto w-full select-none"
      />

      <div className="mx-auto max-w-6xl px-6">
        <div className="rounded-3xl border border-foreground/10 bg-foreground/[0.025] p-6 backdrop-blur-xl sm:p-12">
          <div className="grid gap-7 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:gap-10">
            <div className="max-w-sm">
              <Link
                href="/"
                className="flex items-center gap-2.5 font-[var(--font-display)] text-lg font-bold tracking-[0.15em]"
              >
                <LogoMark className="h-8 w-8" size={32} />
                <span className="uppercase text-foreground">{t.brand}</span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:mt-5">{f.desc}</p>
              <div className="mt-4 flex items-center gap-3 text-muted sm:mt-6">
                <Social
                  label="LinkedIn"
                  href="https://www.linkedin.com/company/lumian-team/"
                >
                  <path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 22 10.5 22 14v7h-4v-6.2c0-1.5-.03-3.4-2.07-3.4-2.07 0-2.39 1.6-2.39 3.3V21H9V9Z" />
                </Social>
                <Social label="Email" href="mailto:lumian.team@gmail.com">
                  <path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6Zm-2 0-8 5-8-5h16Zm0 12H4V8l8 5 8-5v10Z" />
                </Social>
              </div>
            </div>

            {/* link columns: 3-up on mobile, flow into the parent grid on md+ */}
            <div className="grid grid-cols-3 gap-x-4 gap-y-6 md:contents">
              {columns.map((col) => (
                <div key={col.heading}>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted/70">
                    {col.heading}
                  </p>
                  <ul className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <Link
                          href={l.href}
                          className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-foreground/5 pt-5 sm:mt-10 sm:pt-6">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <span className="text-sm text-foreground/80">{f.status}</span>
            </div>
            <EnamadSeal />
          </div>
        </div>

        <p className="py-8 text-center text-[0.68rem] uppercase tracking-[0.3em] text-muted/60 sm:py-16 sm:text-xs">
          © MMXXVI — sudo studio. {f.rights}
        </p>
      </div>
    </footer>
  );
}

// eNamad trust seal — the exact markup eNamad issued, injected verbatim so
// nothing (React attribute handling, next/image, styling) alters it.
export const ENAMAD_HTML = `<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=8624965&Code=toFSFeiT52qtICSdRUTKX9dLc0yvYn4a'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=8624965&Code=toFSFeiT52qtICSdRUTKX9dLc0yvYn4a' alt='' style='cursor:pointer' code='toFSFeiT52qtICSdRUTKX9dLc0yvYn4a'></a>`;

function EnamadSeal() {
  return (
    <div
      className="shrink-0"
      dangerouslySetInnerHTML={{ __html: ENAMAD_HTML }}
    />
  );
}

function Social({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-lg border border-foreground/10 bg-foreground/[0.03] transition-colors hover:border-foreground/25 hover:text-foreground"
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
        {children}
      </svg>
    </a>
  );
}
