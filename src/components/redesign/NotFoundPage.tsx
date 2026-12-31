"use client";

/* The 404 page: says what happened, then offers the ways on. */
import { useSyncExternalStore } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import SiteFooter from "./SiteFooter";
import SiteNav from "./SiteNav";
import Button from "./ui/Button";
import "./redesign.css";
import "./services/services.css";

const COPY = {
  fa: { h1: "این صفحه پیدا نشد", lead: "شاید آدرس اشتباه تایپ شده یا صفحه جابه‌جا شده است. از یکی از این‌ها ادامه بدهید:", home: "صفحه‌ی اصلی", services: "خدمات", works: "نمونه‌کارها" },
  en: { h1: "This page doesn't exist", lead: "The address may be mistyped, or the page has moved. Carry on from one of these:", home: "Home", services: "Services", works: "Our work" },
} as const;

/* The page is built once for every missing address, so the address itself is
   only known in the browser. */
const still = () => () => {};
const address = () => {
  let path = location.pathname;
  try {
    path = decodeURI(path);
  } catch {
    /* a malformed address: show it as typed */
  }
  return path.length > 26 ? `${path.slice(0, 25)}…` : path;
};

export default function NotFoundPage() {
  const { lang } = useLang();
  const path = useSyncExternalStore(still, address, () => "");
  const c = COPY[lang];
  return (
    <div className="rd sv" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <SiteNav />
      <main className="sv-hero sv-404">
        <div className="sv-wrap">
          <div className="sv-term" dir="ltr">
            <p>
              <b>$</b> sudo open {path}
            </p>
            <p>404: not found</p>
          </div>
          <h1>{c.h1}</h1>
          <p className="sv-lead">{c.lead}</p>
          <div className="sv-ctas">
            <Button href="/">{c.home}</Button>
            <Button variant="secondary" href="/services">
              {c.services}
            </Button>
            <Button variant="secondary" href="/works">
              {c.works}
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
