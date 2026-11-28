"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useLang } from "@/i18n/LanguageProvider";
import "./flow.css";

/* ---------------------------------------------------------------------------
   The closing card (Mosey-style): copy + actions on one side, a little
   "a request just came in" scene on the other. The scene's pieces stagger in
   when the card enters the view, then two hairline connectors (with hollow
   end nodes) draw themselves from the notification and the launch pill
   into the to-do card — and keep a short amber segment running along them.
   Connectors are measured from the real boxes, so they hold in RTL too.
--------------------------------------------------------------------------- */

const EMAIL = "lumian.team@gmail.com";
const LINKEDIN = "https://www.linkedin.com/company/lumian-team/";

const COPY = {
  en: {
    notifTitle: "New project request",
    notifBody: "Re: an online store for your brand",
    todo: "Things to do",
    todoCount: "3 tasks",
    rows: [
      "Homepage & brand design",
      "Checkout & payment gateway",
      "Admin panel for orders",
    ],
    inProgress: "In progress",
    toDo: "To do",
    live: "Your site goes live",
    liveSub: "Launch & support included",
    form: {
      name: "Your name",
      phone: "Phone number",
      send: "Request a call",
      sending: "Sending…",
      errName: "Please enter your name.",
      errPhone: "Please enter a valid phone number.",
      errServer: "Something went wrong. Please try again or email us.",
      errRate: "Too many attempts. Please try again in a few minutes.",
      doneTitle: (n: string) => `Thanks, ${n}!`,
      doneBody: "We've got your request and will call you shortly.",
      again: "Send another request",
    },
  },
  fa: {
    notifTitle: "درخواست پروژه جدید",
    notifBody: "درباره: فروشگاه آنلاین برای برند شما",
    todo: "کارهای پیش رو",
    todoCount: "۳ کار",
    rows: [
      "طراحی صفحه اصلی و برند",
      "سبد خرید و درگاه پرداخت",
      "پنل مدیریت سفارش‌ها",
    ],
    inProgress: "در حال انجام",
    toDo: "در صف",
    live: "سایت شما آنلاین می‌شود",
    liveSub: "انتشار و پشتیبانی همراهش",
    form: {
      name: "نام شما",
      phone: "شماره تماس",
      send: "درخواست تماس",
      sending: "در حال ارسال…",
      errName: "لطفاً نام خود را وارد کنید.",
      errPhone: "لطفاً یک شماره تماس معتبر وارد کنید.",
      errServer: "مشکلی پیش آمد. دوباره تلاش کنید یا به ما ایمیل بزنید.",
      errRate: "تعداد درخواست‌ها زیاد بود. چند دقیقه دیگر دوباره تلاش کنید.",
      doneTitle: (n: string) => `ممنون ${n}!`,
      doneBody: "درخواست شما ثبت شد و به‌زودی با شما تماس می‌گیریم.",
      again: "ثبت درخواست دیگر",
    },
  },
} as const;

type Wire = { d: string; a: [number, number]; b: [number, number] };
type Geom = { w: number; h: number; wires: Wire[] };

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Persian / Arabic digits → ASCII, so "۰۹۱۲…" validates and is stored plainly. */
const toAscii = (s: string) =>
  s
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

const phoneOk = (raw: string) => {
  const digits = toAscii(raw).replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return false;
  if (digits.startsWith("09") && !raw.trim().startsWith("+")) {
    return digits.length === 11;
  }
  return true;
};

type FormState =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; field?: "name" | "phone"; msg: string }
  | { kind: "done"; name: string };

function ContactForm({ lang }: { lang: "en" | "fa" }) {
  const f = COPY[lang].form;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [hp, setHp] = useState(""); // honeypot
  const [state, setState] = useState<FormState>({ kind: "idle" });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) {
      setState({ kind: "error", field: "name", msg: f.errName });
      return;
    }
    if (!phoneOk(phone)) {
      setState({ kind: "error", field: "phone", msg: f.errPhone });
      return;
    }
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: n,
          phone: toAscii(phone),
          lang,
          source: "contact",
          website: hp,
        }),
      });
      if (res.status === 429) {
        setState({ kind: "error", msg: f.errRate });
        return;
      }
      if (res.status === 422) {
        setState({ kind: "error", field: "phone", msg: f.errPhone });
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setState({ kind: "done", name: n.split(" ")[0] });
      setName("");
      setPhone("");
    } catch {
      setState({ kind: "error", msg: f.errServer });
    }
  };

  if (state.kind === "done") {
    return (
      <div className="cf__done" role="status">
        <span className="cf__done-check" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="m5 12.5 4.5 4.5L19 7.5"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div className="min-w-0">
          <b>{f.doneTitle(state.name)}</b>
          <p>{f.doneBody}</p>
          <button
            type="button"
            className="cf__again"
            onClick={() => setState({ kind: "idle" })}
          >
            {f.again}
          </button>
        </div>
      </div>
    );
  }

  const err = state.kind === "error" ? state : null;
  const sending = state.kind === "sending";

  return (
    <form className="cf__form" onSubmit={submit} noValidate>
      <div className="cf__fields">
        <label className="cf__field">
          <span className="sr-only">{f.name}</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            placeholder={f.name}
            value={name}
            maxLength={120}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={err?.field === "name" || undefined}
            disabled={sending}
          />
        </label>
        <label className="cf__field">
          <span className="sr-only">{f.phone}</span>
          <input
            type="tel"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder={f.phone}
            value={phone}
            maxLength={32}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={err?.field === "phone" || undefined}
            disabled={sending}
          />
        </label>
        {/* bots fill every field; people never see this one */}
        <input
          className="cf__hp"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          value={hp}
          onChange={(e) => setHp(e.target.value)}
        />
      </div>
      {err && (
        <p className="cf__err" role="alert">
          {err.msg}
        </p>
      )}
      <button
        type="submit"
        className="btn-primary cf__submit"
        disabled={sending}
      >
        {sending ? f.sending : f.send}
        {!sending && (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
            className="rtl-flip"
          >
            <path
              d="M5 12h14m0 0-6-6m6 6-6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </form>
  );
}

export default function CTAFlow() {
  const { t, lang } = useLang();
  const c = COPY[lang];

  const cardRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const todoRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const drawn = useRef(false);
  const lastGeom = useRef("");
  const [geom, setGeom] = useState<Geom | null>(null);

  /* ---- connectors from the real boxes ---- */
  const measure = useCallback(() => {
    const sc = sceneRef.current;
    const n = notifRef.current;
    const td = todoRef.current;
    const bb = bubbleRef.current;
    if (!sc || !n || !td || !bb) return;
    const s = sc.getBoundingClientRect();
    if (s.width === 0) return; // hidden on phones
    // offset* ignore the entrance transforms, so measure from those
    const rel = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== sc) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return {
        l: x,
        r: x + el.offsetWidth,
        t: y,
        b: y + el.offsetHeight,
        w: el.offsetWidth,
        h: el.offsetHeight,
      };
    };
    const rtl = document.documentElement.dir === "rtl";
    const N = rel(n);
    const T = rel(td);
    const B = rel(bb);
    // "towards the to-do card" is +x in LTR, -x in RTL
    const sgn = rtl ? -1 : 1;

    // notification → to-do: drop from under the pill, curve into the card
    const a1: [number, number] = [
      rtl ? N.r - N.w * 0.3 : N.l + N.w * 0.3,
      N.b + 9,
    ];
    const b1: [number, number] = [rtl ? T.r + 9 : T.l - 9, T.t + 38];
    const d1 = `M${r1(a1[0])} ${r1(a1[1])} C${r1(a1[0])} ${r1(b1[1] - 4)} ${r1(
      a1[0] + sgn * 12,
    )} ${r1(b1[1])} ${r1(b1[0])} ${r1(b1[1])}`;

    // launch pill → to-do: rise from the pill's top into the card's bottom
    const a2: [number, number] = [
      rtl ? B.r - B.w * 0.72 : B.l + B.w * 0.72,
      B.t - 9,
    ];
    const b2: [number, number] = [
      rtl ? T.l + T.w * 0.38 : T.r - T.w * 0.38,
      T.b + 9,
    ];
    const my = (a2[1] + b2[1]) / 2;
    const d2 = `M${r1(a2[0])} ${r1(a2[1])} C${r1(a2[0])} ${r1(my)} ${r1(
      b2[0],
    )} ${r1(my)} ${r1(b2[0])} ${r1(b2[1])}`;

    const next: Geom = {
      w: r1(s.width),
      h: r1(s.height),
      wires: [
        { d: d1, a: a1, b: b1 },
        { d: d2, a: a2, b: b2 },
      ],
    };
    const key = JSON.stringify(next);
    if (key === lastGeom.current) return;
    lastGeom.current = key;
    setGeom(next);
  }, []);

  useEffect(() => {
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(measure);
    });
    const ro = new ResizeObserver(() => measure());
    if (sceneRef.current) ro.observe(sceneRef.current);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [measure, lang]);

  /* ---- the card + scene entrance (once) ---- */
  useGSAP(
    () => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduced) return;
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 78%",
          once: true,
        },
      });
      tl.from(cardRef.current, { y: 36, autoAlpha: 0, duration: 0.9 })
        .from(
          ".cf__copy > *",
          { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.07 },
          "-=0.55",
        )
        .from(
          ".cf__piece",
          {
            y: 22,
            scale: 0.94,
            autoAlpha: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "back.out(1.5)",
          },
          "-=0.6",
        );
    },
    { scope: cardRef },
  );

  /* ---- connectors: draw in after the pieces land, then keep running ---- */
  useGSAP(
    () => {
      const scene = sceneRef.current;
      if (!geom || !scene) return;
      const lines = scene.querySelectorAll(".cf__conn");
      const nodes = scene.querySelectorAll(".cf__node");
      const live = () => {
        drawn.current = true;
        scene.classList.add("is-live");
      };
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduced || drawn.current) {
        live();
        return;
      }
      const tl = gsap.timeline({
        delay: 0.9, // let the pieces land first
        scrollTrigger: { trigger: scene, start: "top 80%", once: true },
        onComplete: live,
      });
      tl.from(nodes, {
        scale: 0,
        transformOrigin: "50% 50%",
        duration: 0.4,
        stagger: 0.08,
        ease: "back.out(3)",
      }).fromTo(
        lines,
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.1,
          stagger: 0.25,
          ease: "power2.inOut",
        },
        "-=0.2",
      );
    },
    { scope: sceneRef, dependencies: [geom], revertOnUpdate: true },
  );

  const status = [c.inProgress, c.toDo, c.toDo];

  return (
    <section id="contact" className="section px-6">
      <div ref={cardRef} className="cf__card mx-auto max-w-6xl">
        <div className="cf__grid" aria-hidden />

        <div className="cf__inner">
          {/* ---- left: copy + actions ---- */}
          <div className="cf__copy">
            <span className="eyebrow-pill">
              <span className="eyebrow-pill__dot" />
              {t.cta.eyebrow}
            </span>

            <h2 className="cf__title display-title mt-6">{t.cta.title}</h2>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              {t.cta.body}
            </p>

            <ContactForm lang={lang} />

            <div className="cf__actions cf__actions--alt">
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 22 10.5 22 14v7h-4v-6.2c0-1.5-.03-3.4-2.07-3.4-2.07 0-2.39 1.6-2.39 3.3V21H9V9Z" />
                </svg>
                {t.cta.linkedin}
              </a>
            </div>

            <a href={`mailto:${EMAIL}`} className="cf__mail" dir="ltr">
              {EMAIL}
            </a>
          </div>

          {/* ---- right: the scene ---- */}
          <div ref={sceneRef} className="cf__scene" aria-hidden>
            {geom && (
              <svg
                className="cf__svg"
                viewBox={`0 0 ${geom.w} ${geom.h}`}
                preserveAspectRatio="none"
                fill="none"
              >
                {geom.wires.map((w, i) => (
                  <g key={i}>
                    <path className="fl-guide" d={w.d} />
                    <path className="fl-line cf__conn" d={w.d} pathLength={1} />
                    <path
                      className={`cf__run${i === 1 ? " cf__run--b" : ""}`}
                      d={w.d}
                      pathLength={1}
                    />
                    <circle
                      className="cf__node cf__node--pulse"
                      cx={w.a[0]}
                      cy={w.a[1]}
                      r="5"
                    />
                    <circle
                      className="cf__node"
                      cx={w.b[0]}
                      cy={w.b[1]}
                      r="5"
                    />
                  </g>
                ))}
              </svg>
            )}

            {/* notification */}
            <div ref={notifRef} className="cf__piece cf__notif">
              <span className="cf__bell">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 9.5a6 6 0 1 1 12 0c0 4.2 1.6 5.9 2.3 6.6.2.2 0 .4-.2.4H3.9c-.3 0-.4-.2-.2-.4C4.4 15.4 6 13.7 6 9.5Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10 19.5a2 2 0 0 0 4 0"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="min-w-0">
                <b>{c.notifTitle}</b>
                <small>{c.notifBody}</small>
              </span>
            </div>

            {/* things to do */}
            <div ref={todoRef} className="cf__piece cf__todo">
              <div className="cf__todo-head">
                {c.todo}
                <span>{c.todoCount}</span>
              </div>
              <ul className="cf__rows">
                {c.rows.map((row, i) => (
                  <li key={row} className="cf__row">
                    <span
                      className={`cf__check${i === 0 ? " cf__check--on" : ""}`}
                    />
                    <span className="cf__row-text">{row}</span>
                    <span
                      className={`cf__status${
                        i === 0 ? " cf__status--active" : ""
                      }`}
                    >
                      {status[i]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* where it ends: the launch */}
            <div ref={bubbleRef} className="cf__piece cf__live">
              <span className="cf__live-check">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path
                    d="m5 12.5 4.5 4.5L19 7.5"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="min-w-0">
                <b>{c.live}</b>
                <small>{c.liveSub}</small>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
