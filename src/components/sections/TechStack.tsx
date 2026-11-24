"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from "react";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  SiDjango,
  SiDocker,
  SiLaravel,
  SiLinux,
  SiMysql,
  SiNextdotjs,
  SiNginx,
  SiNodedotjs,
  SiNuxt,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTailwindcss,
  SiTelegram,
  SiTypescript,
  SiVuedotjs,
} from "react-icons/si";
import { useLang } from "@/i18n/LanguageProvider";
import "./techstack.css";

/* ---------------------------------------------------------------------------
   "Build your stack, block by block" — a small 2.5D builder.
   A palette of glassy tool chips on one side; tapping one drops it as a
   block onto a four-shelf rack on the other (frontend on top … ops at the
   bottom). Blocks fall with a weighty squash-and-bounce, the rack wobbles a
   touch on impact, and a readout tracks which layers are covered. Presets
   build a whole stack from the ground up; the first one plays by itself the
   first time the section scrolls into view.
--------------------------------------------------------------------------- */

type LayerId = "fe" | "be" | "db" | "ops";
type IconT = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
type Tech = { id: string; name: string; layer: LayerId; color: string; Icon: IconT };

// top → bottom of the rack
const LAYERS: LayerId[] = ["fe", "be", "db", "ops"];
const CAP = 6; // blocks per shelf (the widest layer)

// brand colours, nudged where the official one vanishes on a dark page
const TECH: Tech[] = [
  { id: "react", name: "React", layer: "fe", color: "#61DAFB", Icon: SiReact },
  { id: "next", name: "Next.js", layer: "fe", color: "var(--foreground)", Icon: SiNextdotjs },
  { id: "vue", name: "Vue", layer: "fe", color: "#4FC08D", Icon: SiVuedotjs },
  { id: "nuxt", name: "Nuxt", layer: "fe", color: "#00DC82", Icon: SiNuxt },
  { id: "ts", name: "TypeScript", layer: "fe", color: "#3178C6", Icon: SiTypescript },
  { id: "tw", name: "Tailwind", layer: "fe", color: "#06B6D4", Icon: SiTailwindcss },
  { id: "python", name: "Python", layer: "be", color: "#4B8BBE", Icon: SiPython },
  { id: "django", name: "Django", layer: "be", color: "#44B78B", Icon: SiDjango },
  { id: "php", name: "PHP", layer: "be", color: "#777BB4", Icon: SiPhp },
  { id: "laravel", name: "Laravel", layer: "be", color: "#FF2D20", Icon: SiLaravel },
  { id: "node", name: "Node.js", layer: "be", color: "#5FA04E", Icon: SiNodedotjs },
  { id: "pg", name: "PostgreSQL", layer: "db", color: "#4169E1", Icon: SiPostgresql },
  { id: "mysql", name: "MySQL", layer: "db", color: "#4479A1", Icon: SiMysql },
  { id: "redis", name: "Redis", layer: "db", color: "#FF4438", Icon: SiRedis },
  { id: "docker", name: "Docker", layer: "ops", color: "#2496ED", Icon: SiDocker },
  { id: "nginx", name: "Nginx", layer: "ops", color: "#009639", Icon: SiNginx },
  { id: "linux", name: "Linux", layer: "ops", color: "#FCC624", Icon: SiLinux },
  { id: "tg", name: "Telegram API", layer: "ops", color: "#26A5E4", Icon: SiTelegram },
];
const BY_ID = new Map(TECH.map((t) => [t.id, t]));
const TOTAL = TECH.length;

type PresetId = "store" | "admin" | "company" | "bot";
const PRESETS: { id: PresetId; ids: string[] }[] = [
  {
    id: "store",
    ids: ["next", "react", "ts", "tw", "django", "python", "pg", "redis", "docker", "nginx"],
  },
  {
    id: "admin",
    ids: ["vue", "ts", "tw", "laravel", "php", "mysql", "redis", "docker", "linux"],
  },
  {
    id: "company",
    ids: ["nuxt", "vue", "tw", "node", "pg", "nginx", "linux"],
  },
  {
    id: "bot",
    ids: ["python", "django", "pg", "redis", "tg", "docker", "linux"],
  },
];

const COPY = {
  en: {
    eyebrow: "Our stack",
    title: "Build your stack, block by block",
    lead: "The tools we ship with every day. Tap a few — or start from a preset — and watch a project's stack come together, layer by layer.",
    presets: "Start from",
    preset: {
      store: "Online store",
      admin: "Admin panel",
      company: "Company website",
      bot: "Telegram bot",
    } as Record<PresetId, string>,
    clear: "Clear",
    hint: "Tap a tool to drop it in — tap it again to pull it out.",
    layer: {
      fe: "Frontend",
      be: "Backend",
      db: "Data",
      ops: "Ops & integrations",
    } as Record<LayerId, string>,
    short: { fe: "Frontend", be: "Backend", db: "Data", ops: "Ops" } as Record<LayerId, string>,
    count: (n: string, total: string) => `${n} / ${total} blocks`,
    ready: "Full stack — ready to ship",
    empty: "Empty rack — drop a block in",
    remove: "Tap a block to remove it",
    removeLabel: (name: string) => `Remove ${name} from the stack`,
    stageLabel: "Your stack",
    palette: "Tools",
  },
  fa: {
    eyebrow: "ابزارهای ما",
    title: "استک پروژه‌تان را بلوک به بلوک بسازید",
    lead: "ابزارهایی که هر روز با آن‌ها می‌سازیم. چندتایی را انتخاب کنید — یا از یک نمونهٔ آماده شروع کنید — و ببینید استک یک پروژه چطور لایه به لایه شکل می‌گیرد.",
    presets: "شروع از",
    preset: {
      store: "فروشگاه آنلاین",
      admin: "پنل مدیریت",
      company: "سایت شرکتی",
      bot: "ربات تلگرام",
    } as Record<PresetId, string>,
    clear: "پاک کردن",
    hint: "روی هر ابزار بزنید تا در استک بیفتد؛ دوباره بزنید تا برداشته شود.",
    layer: {
      fe: "فرانت‌اند",
      be: "بک‌اند",
      db: "داده",
      ops: "زیرساخت و اتصال‌ها",
    } as Record<LayerId, string>,
    short: { fe: "فرانت‌اند", be: "بک‌اند", db: "داده", ops: "زیرساخت" } as Record<LayerId, string>,
    count: (n: string, total: string) => `${n} از ${total} بلوک`,
    ready: "فول‌استک — آمادهٔ انتشار",
    empty: "قفسه خالی است — یک بلوک بیندازید",
    remove: "برای برداشتن، روی بلوک بزنید",
    removeLabel: (name: string) => `برداشتن ${name} از استک`,
    stageLabel: "استک شما",
    palette: "ابزارها",
  },
};

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const num = (n: number, fa: boolean) =>
  fa ? String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]) : String(n);

const STAGGER = 240; // ms between preset drops
const CLEAR_PAUSE = 380; // ms for the old blocks to pop before a preset builds
const IMPACT = 0.46; // fraction of the drop at which a block hits its shelf
const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, delay, ease },
});

export default function TechStack() {
  const { lang } = useLang();
  const fa = lang === "fa";
  const c = COPY[lang];
  const reduced = useReducedMotion();

  const [stack, setStack] = useState<string[]>([]);
  const [preset, setPreset] = useState<PresetId | null>(null);
  const [rowH, setRowH] = useState(110);

  const stageRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);
  const [towerScope, animateTower] = useAnimate<HTMLDivElement>();
  const inView = useInView(stageRef, { once: true, amount: 0.45 });

  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  // row height drives how far a block has to fall to reach its shelf
  useEffect(() => {
    const el = towerScope.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRowH(el.offsetHeight / LAYERS.length));
    ro.observe(el);
    return () => ro.disconnect();
  }, [towerScope]);

  // the rack sways a little the moment a block lands (towards its side)
  const wobble = useCallback(
    (dir: number, afterMs: number) => {
      if (reduced) return;
      const id = window.setTimeout(() => {
        if (!towerScope.current) return;
        const a = 0.75 * (dir === 0 ? 1 : Math.sign(dir));
        animateTower(
          towerScope.current,
          { rotate: [0, a, -a * 0.6, a * 0.28, 0], y: [0, 2.5, 0, 0.6, 0] },
          { duration: 0.75, ease: "easeOut" },
        );
      }, afterMs);
      timers.current.push(id);
    },
    [animateTower, reduced, towerScope],
  );

  // where a block lands sideways (−: start side … +: end side) — mirrors in RTL
  const offsetFor = useCallback(
    (ids: string[], id: string) => {
      const layer = BY_ID.get(id)!.layer;
      const row = ids.filter((x) => BY_ID.get(x)!.layer === layer);
      const off = row.indexOf(id) - (row.length - 1) / 2;
      return fa ? -off : off;
    },
    [fa],
  );

  // the single source of truth for timers and handlers; state mirrors it
  // Every fresh drop gets a new generation, so a block re-added while its
  // old copy is still popping out mounts as a new element (and falls again)
  // instead of reviving the exiting one.
  const stackRef = useRef<string[]>([]);
  const genRef = useRef<Record<string, number>>({});
  const [gen, setGen] = useState<Record<string, number>>({});
  const commit = useCallback((next: string[]) => {
    const prev = stackRef.current;
    const g = { ...genRef.current };
    next.forEach((id) => {
      if (!prev.includes(id)) g[id] = (g[id] ?? 0) + 1;
    });
    genRef.current = g;
    stackRef.current = next;
    setGen(g);
    setStack(next);
  }, []);

  const add = useCallback(
    (id: string) => {
      const s = stackRef.current;
      if (s.includes(id)) return;
      const next = [...s, id];
      commit(next);
      const li = LAYERS.indexOf(BY_ID.get(id)!.layer);
      wobble(offsetFor(next, id), dropDuration(li) * 1000 * IMPACT);
    },
    [commit, offsetFor, wobble],
  );

  const toggle = (id: string) => {
    touched.current = true;
    clearTimers();
    setPreset(null);
    if (stackRef.current.includes(id)) commit(stackRef.current.filter((x) => x !== id));
    else add(id);
  };

  const runPreset = useCallback(
    (pid: PresetId, fromUser = true) => {
      if (fromUser) touched.current = true;
      clearTimers();
      setPreset(pid);
      // build from the ground up: ops first, frontend last
      const ids = [...PRESETS.find((p) => p.id === pid)!.ids].sort(
        (a, b) =>
          LAYERS.indexOf(BY_ID.get(b)!.layer) - LAYERS.indexOf(BY_ID.get(a)!.layer),
      );
      if (reduced) {
        commit(ids);
        return;
      }
      const wait = stackRef.current.length ? CLEAR_PAUSE : 0;
      commit([]);
      ids.forEach((id, i) => {
        timers.current.push(window.setTimeout(() => add(id), wait + i * STAGGER));
      });
    },
    [add, clearTimers, commit, reduced],
  );

  const clear = () => {
    touched.current = true;
    clearTimers();
    setPreset(null);
    commit([]);
  };

  // first time the rack is on screen, build one stack on its own
  useEffect(() => {
    if (!inView || touched.current) return;
    const id = window.setTimeout(() => {
      if (!touched.current) runPreset("store", false);
    }, 350);
    return () => window.clearTimeout(id);
  }, [inView, runPreset]);

  const counts = Object.fromEntries(
    LAYERS.map((l) => [l, stack.filter((id) => BY_ID.get(id)!.layer === l).length]),
  ) as Record<LayerId, number>;
  const covered = LAYERS.filter((l) => counts[l] > 0);
  const full = covered.length === LAYERS.length;

  return (
    <section id="stack" className="ts">
      <div className="mx-auto max-w-6xl px-6">
        {/* ---- heading ---- */}
        <div className="mx-auto max-w-2xl text-center">
          <motion.span className="eyebrow-pill" {...rise()}>
            <span className="eyebrow-pill__dot" />
            {c.eyebrow}
          </motion.span>
          <motion.h2
            className="display-title mt-6 text-3xl sm:text-4xl lg:text-[2.9rem]"
            {...rise(0.05)}
          >
            {c.title}
          </motion.h2>
          <motion.p
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted"
            {...rise(0.1)}
          >
            {c.lead}
          </motion.p>
        </div>

        <motion.div className="ts__grid" {...rise(0.15)}>
          {/* ---- palette ---- */}
          <div className="ts__palette">
            <div className="ts__presets">
              <span className="ts__presets-label">{c.presets}</span>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="ts__preset"
                  aria-pressed={preset === p.id}
                  onClick={() => runPreset(p.id)}
                >
                  {c.preset[p.id]}
                </button>
              ))}
              <button
                type="button"
                className="ts__clear"
                onClick={clear}
                disabled={stack.length === 0}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M4 7h16M9 7V4.5h6V7m-8 0 .8 12.5h8.4L17 7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {c.clear}
              </button>
            </div>

            <div className="ts__groups" role="group" aria-label={c.palette}>
              {LAYERS.map((l) => (
                <div key={l} className="ts__group">
                  <div className="ts__group-head">
                    <span className="ts__node" data-on={counts[l] > 0} />
                    <span className="ts__group-name">{c.layer[l]}</span>
                    <span className="ts__group-wire" />
                    <span className="ts__group-count">
                      {num(counts[l], fa)}/{num(TECH.filter((t) => t.layer === l).length, fa)}
                    </span>
                  </div>
                  <div className="ts__tiles">
                    {TECH.filter((t) => t.layer === l).map((t) => {
                      const on = stack.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className="ts__tile"
                          aria-pressed={on}
                          onClick={() => toggle(t.id)}
                          style={{ "--c": t.color } as CSSProperties}
                        >
                          <span className="ts__tile-icon">
                            <t.Icon aria-hidden />
                          </span>
                          <span dir="ltr">{t.name}</span>
                          <span className="ts__tile-mark" aria-hidden />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <p className="ts__hint">{c.hint}</p>
          </div>

          {/* ---- the rack ---- */}
          <div ref={stageRef} className="ts__stage" aria-label={c.stageLabel} role="group">
            <div className="ts__dots" aria-hidden />
            <div ref={towerScope} className="ts__tower">
              {LAYERS.map((l, li) => {
                const row = stack.filter((id) => BY_ID.get(id)!.layer === l);
                return (
                  <div key={l} className="ts__row" data-first={li === 0} data-on={row.length > 0}>
                    <span className="ts__post ts__post--a" aria-hidden />
                    <span className="ts__post ts__post--b" aria-hidden />
                    <span className="ts__plate-top" aria-hidden />
                    <span className="ts__plate-side" aria-hidden />
                    <span className="ts__plate-front" aria-hidden>
                      <span className="ts__pin ts__pin--a" />
                      <span className="ts__pin ts__pin--b" />
                    </span>
                    <span className="ts__row-label" aria-hidden>
                      <span>{c.layer[l]}</span>
                      <span className="ts__row-count">
                        {num(row.length, fa)}/{num(CAP, fa)}
                      </span>
                    </span>

                    <AnimatePresence>
                      {row.map((id, i) => {
                        const t = BY_ID.get(id)!;
                        const off = (i - (row.length - 1) / 2) * (fa ? -1 : 1);
                        const rank = fa ? row.length - 1 - i : i;
                        return (
                          <Block
                            key={`${id}:${gen[id] ?? 0}`}
                            tech={t}
                            off={off}
                            rank={rank}
                            drop={(li + 1) * rowH + 70}
                            duration={dropDuration(li)}
                            reduced={!!reduced}
                            label={c.removeLabel(t.name)}
                            onRemove={() => toggle(id)}
                          />
                        );
                      })}
                    </AnimatePresence>
                  </div>
                );
              })}
              <span className="ts__ground" aria-hidden />
            </div>

            {/* ---- readout ---- */}
            <div className="ts__readout" aria-live="polite">
              <span className="ts__total">{c.count(num(stack.length, fa), num(TOTAL, fa))}</span>
              <span className="ts__layers">
                {LAYERS.map((l) => (
                  <span key={l} className="ts__chip" data-on={counts[l] > 0}>
                    <span className="ts__chip-dot">{counts[l] > 0 && <Tick />}</span>
                    {c.short[l]}
                  </span>
                ))}
              </span>
              <span className="ts__status" data-full={full}>
                {full ? c.ready : stack.length === 0 ? c.empty : c.remove}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// lower shelves are farther to fall, so they take a little longer
function dropDuration(layerIndex: number) {
  return 0.78 + layerIndex * 0.07;
}

function Block({
  tech,
  off,
  rank,
  drop,
  duration,
  reduced,
  label,
  onRemove,
}: {
  tech: Tech;
  off: number;
  rank: number;
  drop: number;
  duration: number;
  reduced: boolean;
  label: string;
  onRemove: () => void;
}) {
  const impact = IMPACT;
  return (
    <motion.div
      className="ts__slot"
      style={{ "--off": off, "--c": tech.color, zIndex: 2 + rank } as CSSProperties}
      initial={false}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.15 } }
          : {
              opacity: 0,
              y: -34,
              scale: 0.8,
              rotate: off < 0 ? -12 : 12,
              transition: { duration: 0.32, ease: "easeIn" },
            }
      }
    >
      {!reduced && (
        <motion.span
          className="ts__ripple"
          aria-hidden
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: [0, 0.75, 0], scale: [0.3, 1, 1.45] }}
          transition={{ delay: duration * impact, duration: 0.6, ease: "easeOut" }}
        />
      )}
      <motion.button
        type="button"
        className="ts__block"
        aria-label={label}
        title={tech.name}
        onClick={onRemove}
        initial={reduced ? false : { y: -drop, opacity: 0 }}
        animate={
          reduced
            ? { y: 0, opacity: 1 }
            : {
                y: [-drop, 0, -16, 0, -4, 0],
                scaleY: [1.08, 0.8, 1.05, 0.95, 1.01, 1],
                scaleX: [0.94, 1.14, 0.97, 1.03, 1, 1],
                opacity: 1,
              }
        }
        transition={{
          default: {
            duration,
            times: [0, impact, 0.63, 0.79, 0.9, 1],
            ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
          },
          opacity: { duration: 0.18 },
        }}
      >
        <span className="ts__body">
          <span className="ts__face ts__face--top" />
          <span className="ts__face ts__face--side" />
          <span className="ts__face ts__face--front">
            <tech.Icon aria-hidden />
            <span className="ts__bname" dir="ltr">
              {tech.name.replace(" API", "")}
            </span>
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}

function Tick() {
  return (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
