"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  PiChartLineUpLight,
  PiDeviceMobileLight,
  PiLifebuoyLight,
  PiPackageLight,
  PiPlugsConnectedLight,
  PiRobotLight,
  PiRocketLaunchLight,
  PiShieldCheckLight,
  PiSquaresFourLight,
  PiStackLight,
  PiStorefrontLight,
  PiUsersThreeLight,
} from "react-icons/pi";
import { useLang } from "@/i18n/LanguageProvider";
import type { Dict } from "@/i18n/dictionary";
import LogoMark from "@/components/ui/LogoMark";
import "./home.css";

type IconT = ComponentType<{ className?: string }>;
type Mock = Dict["tabs"]["items"][number]["mock"];
type Status = Dict["tabs"]["status"];

const ICONS: IconT[][] = [
  [PiRocketLaunchLight, PiStackLight, PiUsersThreeLight],
  [PiShieldCheckLight, PiSquaresFourLight, PiLifebuoyLight],
  [PiStorefrontLight, PiPackageLight, PiDeviceMobileLight],
  [PiRobotLight, PiPlugsConnectedLight, PiChartLineUpLight],
];

// per-row status in the mock window
const ROW_STATE = ["done", "done", "active", "todo"] as const;
const ease = [0.22, 1, 0.36, 1] as const;
const AUTO_MS = 7000;

/**
 * Who we build for — Mosey's "Finance / Head of People / …" block, our way.
 * Tabs auto-advance (with a filling underline) while the section is on
 * screen; hovering pauses, clicking jumps. On every switch the points slide
 * in one by one, the app rows load in and the action card springs in.
 */
export default function AudienceTabs() {
  const { t } = useLang();
  const tabs = t.tabs;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const item = tabs.items[active];
  const running = inView && !paused;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => setActive((a) => (a + 1) % tabs.items.length),
      AUTO_MS,
    );
    return () => window.clearTimeout(id);
  }, [active, running, tabs.items.length]);

  return (
    <section ref={ref} id="services" className="at">
      <div className="mx-auto max-w-6xl px-6">
        <div className="at__bar" role="tablist">
          {tabs.items.map((it, i) => (
            <button
              key={it.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              className="at__tab"
              onClick={() => setActive(i)}
            >
              {it.label}
              {i === active && (
                <motion.span
                  layoutId="at-ink"
                  className="at__ink"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                >
                  <span
                    key={`${active}-${running}`}
                    className="at__ink-fill"
                    data-running={running}
                    style={{ animationDuration: `${AUTO_MS}ms` }}
                  />
                </motion.span>
              )}
            </button>
          ))}
        </div>

        <div
          className="at__grid"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* ---- the three points ---- */}
          <div className="at__points" role="tabpanel">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                {item.points.map((p, i) => {
                  const Icon = ICONS[active][i];
                  return (
                    <motion.div
                      key={p.title}
                      className="at__point"
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.08 + i * 0.1,
                        duration: 0.55,
                        ease,
                      }}
                    >
                      <h3 className="at__point-title">
                        <motion.span
                          className="at__icon"
                          initial={{ scale: 0.4, rotate: -25 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            delay: 0.12 + i * 0.1,
                            type: "spring",
                            stiffness: 300,
                            damping: 14,
                          }}
                        >
                          <Icon />
                        </motion.span>
                        {p.title}
                      </h3>
                      <p className="at__point-desc">{p.desc}</p>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ---- the product-style visual ---- */}
          <div className="at__visual">
            <div className="at__dots" aria-hidden />
            <AnimatePresence mode="wait" initial={false}>
              <MockApp key={active} mock={item.mock} status={tabs.status} />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function MockApp({ mock, status }: { mock: Mock; status: Status }) {
  return (
    <motion.div
      className="at__mock"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      aria-hidden
    >
      {/* the app window rises in */}
      <motion.div
        className="at__app"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease }}
      >
        <div className="at__app-top">
          <LogoMark size={18} />
          <span className="at__app-name">{mock.window}</span>
          <span className="at__app-search" />
        </div>
        <div className="at__app-body">
          <div className="at__app-side">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} data-on={i === 1} />
            ))}
          </div>
          <div className="at__app-main">
            {/* progress bar fills as the rows complete */}
            <div className="at__progress">
              <motion.span
                initial={{ width: "0%" }}
                animate={{ width: "62%" }}
                transition={{ delay: 0.3, duration: 1.2, ease }}
              />
            </div>
            {mock.rows.map((r, i) => {
              const st = ROW_STATE[i];
              return (
                <motion.div
                  key={r}
                  className="at__row"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.09, duration: 0.45, ease }}
                >
                  <span className={`at__state at__state--${st}`}>
                    {st === "done" && <Tick />}
                  </span>
                  <span className="at__row-label">{r}</span>
                  <span className={`at__pill at__pill--${st}`}>
                    {status[st]}
                  </span>
                </motion.div>
              );
            })}
            <div className="at__skeleton">
              <i style={{ width: "72%" }} />
              <i style={{ width: "54%" }} />
            </div>
          </div>
        </div>
      </motion.div>

      {/* the action card springs in from the side */}
      <motion.div
        className="at__float"
        initial={{ opacity: 0, x: 60, rotate: 4, scale: 0.94 }}
        animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
        transition={{
          delay: 0.45,
          type: "spring",
          stiffness: 160,
          damping: 18,
        }}
      >
        <div className="at__float-title">
          <span className="at__spark" />
          {mock.card}
        </div>
        <div className="at__float-rule" />
        <ul className="at__steps">
          {mock.steps.map((s, i) => (
            <motion.li
              key={s}
              data-done={i < 2}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + i * 0.15 }}
            >
              <span className="at__tick">{i < 2 && <Tick />}</span>
              {s}
            </motion.li>
          ))}
        </ul>
        <motion.span
          className="at__btn"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: [0.9, 1.04, 1], opacity: 1 }}
          transition={{ delay: 1.15, duration: 0.5 }}
        >
          {mock.button}
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

function Tick() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
