"use client";

import Link from "next/link";
import { FaLinkedinIn } from "react-icons/fa";
import { HiOutlineEnvelope } from "react-icons/hi2";
import { useLang } from "@/i18n/LanguageProvider";
import LogoMark from "@/components/ui/LogoMark";
import { ENAMAD_HTML } from "@/components/layout/SiteFooter";
import GlowWave from "./GlowWave";
import "./fa.css";

/** Persian footer — a dark band that rises out of the page on a wave. */
export default function FaFooter() {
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
        { label: f.links.team, href: "/team" },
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
    <footer className="fa-site fa-footer" style={{ background: "transparent" }}>
      <GlowWave edge="top" shape="slope" flip />
      <div className="fa-band">
        <div className="fa-band__glow" />
        <div className="fa-container fa-footer__inner">
          <div className="fa-footer__grid">
            <div>
              <Link href="/" className="fa-footer__brand">
                <LogoMark size={34} />
                <span className="fa-en">{t.brand}</span>
              </Link>
              <p className="fa-footer__desc">{f.desc}</p>
              <div className="fa-footer__social">
                <a
                  href="https://www.linkedin.com/company/lumian-team/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                >
                  <FaLinkedinIn size={16} />
                </a>
                <a href="mailto:lumian.team@gmail.com" aria-label="Email">
                  <HiOutlineEnvelope size={18} />
                </a>
              </div>
            </div>

            <div className="fa-footer__cols">
              {columns.map((col) => (
                <div key={col.heading}>
                  <p className="fa-footer__h">{col.heading}</p>
                  <ul className="fa-footer__links">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="fa-footer__bottom">
            <div className="fa-footer__trust">
              <div dangerouslySetInnerHTML={{ __html: ENAMAD_HTML }} />
              <span className="fa-footer__status">
                <i />
                {f.status}
              </span>
            </div>
            <p className="fa-footer__copy">
              © ۱۴۰۵ — <span className="fa-en">{t.brand}</span>. {f.rights}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
