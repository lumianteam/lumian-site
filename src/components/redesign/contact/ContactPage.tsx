"use client";

/* The contact page (/contact).
   Hero: how to reach us — phone, Telegram, email as cards on the site's
   pixel icon tiles (tap to open, a small button copies the value) — beside a
   slowly turning pixel globe with the team's peep characters standing at
   its foot, "online".
   Then a short brief form: it composes an email (no backend yet) with what
   the visitor chose, and offers Telegram as the quicker route.
   Phones get one column: globe, then the cards, then the form. */
import { useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { CONTACT } from "@/data/contact";
import { api } from "@/lib/api";
import { TEAM } from "@/data/teamMembers";
import SiteNav from "../SiteNav";
import SiteFooter from "../SiteFooter";
import { Kicker } from "../ui/SectionHeader";
import PixelIcon, { type PixelIconName } from "../ui/PixelIcon";
import PixelGlobe from "./PixelGlobe";
import "../redesign.css";
import "./contact.css";

const COPY = {
  fa: {
    cmd: "sudo contact --now",
    title: "تماس با ما",
    lead: "ایده، پروژه یا فقط یک سؤال؟ از هر راهی که راحت‌ترید با ما در تماس باشید؛ خود تیمی که می‌سازد جواب‌تان را می‌دهد.",
    ways: { phone: ["تماس تلفنی", "زنگ بزنید"], telegram: ["تلگرام", "پیام بدهید"], mail: ["ایمیل", "ایمیل بزنید"] },
    copy: "کپی",
    copied: "کپی شد",
    facts: [
      ["clock", "شنبه تا پنجشنبه، ۹ تا ۱۸"],
      ["send", "پاسخ در کمتر از یک روز کاری"],
      ["pin", "یزد، ایران · همکاری از راه دور"],
    ] as [PixelIconName, string][],
    online: "تیم آنلاین است",
    hi: "سلام! چطور کمک کنیم؟",
    formKick: "فرم شروع پروژه",
    formTitle: "چند خط درباره‌ی پروژه‌تان بنویسید",
    formLead: "فرم را پر کنید و ارسال را بزنید؛ معمولاً در کمتر از یک روز کاری پاسخ می‌دهیم. اگر عجله دارید، در تلگرام پیام بدهید.",
    name: "نام شما",
    namePh: "مثلاً سارا احمدی",
    reach: "راه ارتباط با شما",
    reachPh: "ایمیل یا شماره‌ی همراه",
    need: "به چه چیزی نیاز دارید؟",
    needs: ["وب‌سایت", "اپلیکیشن", "پنل و داشبورد", "فروشگاه آنلاین", "برند و گرافیک", "اتوماسیون", "هنوز مطمئن نیستم"],
    when: "زمان‌بندی",
    whens: ["هرچه زودتر", "۱ تا ۳ ماه", "انعطاف‌پذیر"],
    msg: "درباره‌ی پروژه",
    msgPh: "کسب‌وکارتان چیست و چه چیزی می‌خواهید بسازید؟",
    send: "ارسال پیام",
    sending: "در حال ارسال…",
    failed: "ارسال نشد؛ لطفاً دوباره تلاش کنید یا در تلگرام پیام بدهید.",
    tg: "یا در تلگرام پیام بدهید",
    sent: "پیامتان رسید! به‌زودی با شما تماس می‌گیریم.",
    again: "ارسال یک پیام دیگر",
  },
  en: {
    cmd: "sudo contact --now",
    title: "Contact us",
    lead: "An idea, a project, or just a question? Reach us however suits you — the team that builds is the team that answers.",
    ways: { phone: ["Call us", "Call"], telegram: ["Telegram", "Message"], mail: ["Email", "Write"] },
    copy: "Copy",
    copied: "Copied",
    facts: [
      ["clock", "Sat–Thu, 9:00–18:00 (Iran time)"],
      ["send", "Replies within one working day"],
      ["pin", "Yazd, Iran · working remotely"],
    ] as [PixelIconName, string][],
    online: "The team is online",
    hi: "Hi! How can we help?",
    formKick: "Project brief",
    formTitle: "Tell us a little about your project",
    formLead: "Fill this in and hit send — we usually reply within one working day. In a hurry? Message us on Telegram.",
    name: "Your name",
    namePh: "e.g. Sara Ahmadi",
    reach: "How to reach you",
    reachPh: "Email or mobile number",
    need: "What do you need?",
    needs: ["Website", "App", "Dashboard", "Online store", "Brand & graphics", "Automation", "Not sure yet"],
    when: "Timeline",
    whens: ["As soon as possible", "1–3 months", "Flexible"],
    msg: "About the project",
    msgPh: "What's your business and what would you like to build?",
    send: "Send",
    sending: "Sending…",
    failed: "It didn't go through — please try again or message us on Telegram.",
    tg: "or message us on Telegram",
    sent: "Got it! We'll be in touch soon.",
    again: "Send another message",
  },
};

export default function ContactPage() {
  const { lang } = useLang();
  const c = COPY[lang];
  const [copied, setCopied] = useState<string | null>(null);
  const [needs, setNeeds] = useState<string[]>([]);
  const [when, setWhen] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [name, setName] = useState("");
  const [reach, setReach] = useState("");
  const [msg, setMsg] = useState("");
  /* one pixel per step done, for the progress bar in the window's title bar */
  const done = [name.trim(), reach.trim(), needs.length > 0, when, msg.trim()].map(Boolean);
  const ready = done[0] && done[1] && done[4];

  const ways: { key: "phone" | "telegram" | "mail"; icon: PixelIconName; value: string; href: string; external?: boolean }[] = [
    { key: "phone", icon: "phone", value: CONTACT.phone.display, href: `tel:${CONTACT.phone.tel}` },
    { key: "telegram", icon: "telegram", value: `@${CONTACT.telegram.handle}`, href: CONTACT.telegram.url, external: true },
    { key: "mail", icon: "mail", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  ];

  const copy = async (key: string, value: string) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      /* the async clipboard can be refused (no focus, older browsers):
         fall back to a hidden field + the old copy command */
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.append(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
    }
    if (!ok) return;
    setCopied(key);
    setTimeout(() => setCopied((k) => (k === key ? null : k)), 1600);
  };

  const toggle = (n: string) => setNeeds((xs) => (xs.includes(n) ? xs.filter((x) => x !== n) : [...xs, n]));

  /* save the request on our server — it shows up in the admin dashboard */
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ready || state === "sending") return;
    const website = String(new FormData(e.currentTarget).get("website") || "");
    setState("sending");
    try {
      await api("/api/leads", {
        method: "POST",
        json: { name: name.trim(), contact: reach.trim(), needs, timeline: when, message: msg.trim(), lang, website },
      });
      setState("sent");
      setName("");
      setReach("");
      setMsg("");
      setNeeds([]);
      setWhen(null);
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="rd ct" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      {/* ---------- hero ---------- */}
      <section className="ct-hero">
        <SiteNav />
        <div className="ct-hero__grid">
          <div className="ct-visual">
            <PixelGlobe className="ct-globe" />
            {/* the team standing at the foot of the globe */}
            <div className="ct-team" aria-label={c.online}>
              <span className="ct-team__hi">{c.hi}</span>
              <ul>
                {TEAM.filter((m) => m.avatar).map((m, i) => (
                  <li key={m.id} style={{ "--i": i } as React.CSSProperties}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.avatar} alt={m.name[lang]} title={m.name[lang]} />
                  </li>
                ))}
              </ul>
              <span className="ct-team__on">
                <i aria-hidden="true" />
                {c.online}
              </span>
            </div>
          </div>

          <div className="ct-intro">
            <Kicker mono>
              <b>$</b> {c.cmd}
            </Kicker>
            <h1>{c.title}</h1>
            <p className="ct-lead">{c.lead}</p>

            <ul className="ct-ways">
              {ways.map((w) => (
                <li key={w.key} className="ct-way">
                  <a href={w.href} {...(w.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <PixelIcon name={w.icon} />
                    <span className="ct-way__txt">
                      <small>{c.ways[w.key][0]}</small>
                      {/* long addresses may break after the @, never mid-word */}
                      <b dir="ltr">
                        {w.value.includes("@") && !w.value.startsWith("@") ? (
                          <>
                            {w.value.split("@")[0]}@<wbr />
                            {w.value.split("@")[1]}
                          </>
                        ) : (
                          w.value
                        )}
                      </b>
                    </span>
                    <span className="ct-way__go">{c.ways[w.key][1]}</span>
                  </a>
                  <button type="button" className={`ct-copy${copied === w.key ? " is-done" : ""}`} onClick={() => copy(w.key, w.value)} aria-label={`${c.copy}: ${w.value}`}>
                    {copied === w.key ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    ) : (
                      c.copy
                    )}
                    {/* announced to screen readers when it changes */}
                    <span className="ct-sr" aria-live="polite">
                      {copied === w.key ? c.copied : ""}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <ul className="ct-facts">
              {c.facts.map(([icon, text]) => (
                <li key={text}>
                  <PixelIcon name={icon} size="sm" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- brief form ---------- */}
      <section className="ct-brief">
        <div className="ct-brief__in">
          <div className="ct-brief__head">
            <Kicker>{c.formKick}</Kicker>
            <h2 className="rd-h2">{c.formTitle}</h2>
            <p>{c.formLead}</p>
            <a className="ct-tg" href={CONTACT.telegram.url} target="_blank" rel="noopener noreferrer">
              <PixelIcon name="telegram" size="sm" />
              <span>
                <small>{c.tg}</small>
                <b dir="ltr">@{CONTACT.telegram.handle}</b>
              </span>
            </a>
          </div>

          {/* the brief as a small "new project" window */}
          <form className="ct-form" onSubmit={submit}>
            <div className="ct-form__bar">
              <span className="ct-form__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="ct-form__path" dir="ltr">
                ~/sudo/new-project
              </span>
              <span className="ct-form__progress" aria-hidden="true">
                {done.map((d, i) => (
                  <i key={i} className={d ? "is-on" : undefined} />
                ))}
              </span>
            </div>

            <div className="ct-form__body">
              {/* name and how to reach you, side by side */}
              <div className="ct-pair">
                <label className="ct-step">
                  <span className="ct-step__head">
                    <span className="ct-step__no" dir="ltr">
                      01
                    </span>
                    {c.name}
                  </span>
                  <input name="name" required autoComplete="name" placeholder={c.namePh} value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="ct-step">
                  <span className="ct-step__head">
                    <span className="ct-step__no" dir="ltr">
                      02
                    </span>
                    {c.reach}
                  </span>
                  <input name="reach" required autoComplete="email" inputMode="email" placeholder={c.reachPh} dir="auto" value={reach} onChange={(e) => setReach(e.target.value)} />
                </label>
              </div>

              {/* a labelled group (not a fieldset: its legend escapes the layout) */}
              <div className="ct-step" role="group" aria-labelledby="ct-need">
                <span className="ct-step__head" id="ct-need">
                  <span className="ct-step__no" dir="ltr">
                    03
                  </span>
                  {c.need}
                </span>
                <div className="ct-chips">
                  {c.needs.map((n) => (
                    <button key={n} type="button" aria-pressed={needs.includes(n)} onClick={() => toggle(n)}>
                      <i aria-hidden="true" />
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ct-step is-inline" role="group" aria-labelledby="ct-when">
                <span className="ct-step__head" id="ct-when">
                  <span className="ct-step__no" dir="ltr">
                    04
                  </span>
                  {c.when}
                </span>
                <div className="ct-seg">
                  {c.whens.map((w) => (
                    <button key={w} type="button" aria-pressed={when === w} onClick={() => setWhen((x) => (x === w ? null : w))}>
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ct-step">
                <span className="ct-step__head">
                  <span className="ct-step__no" dir="ltr">
                    05
                  </span>
                  {c.msg}
                </span>
                <textarea name="msg" required rows={3} placeholder={c.msgPh} value={msg} onChange={(e) => setMsg(e.target.value)} />
              </label>

              {/* a field people never see; bots fill it in */}
              <input className="ct-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

              <div className="ct-actions">
                <button type="submit" className="rd-btn rd-btn--primary rd-btn--md ct-send" disabled={!ready || state === "sending"}>
                  {state === "sending" ? c.sending : c.send}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 12l16-8-6 16-2.5-6.5zM11.5 13.5L20 4" />
                  </svg>
                </button>
                {state === "sent" && (
                  <p className="ct-note is-ok" role="status">
                    <span aria-hidden="true">✓</span>
                    {c.sent}
                  </p>
                )}
                {state === "failed" && (
                  <p className="ct-note is-err" role="alert">
                    {c.failed}
                  </p>
                )}
              </div>
            </div>

          </form>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
