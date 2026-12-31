"use client";

import { useState } from "react";
import Link from "next/link";
import BoxMark from "@/components/redesign/BoxMark";
import { api } from "@/lib/api";
import { Field, Password, Text, errText } from "./fields";
import type { User } from "./types";

/* The sign-in screen: the form on one side, a deep panel on the other whose
   lower edge breaks into the site's pixels (same idea as the CTA band). */

/* a fixed pattern, so the server and the browser draw the same pixels:
   the lower the row, the fuller it is; a few of the top ones are teal */
const COLS = 24;
const ROWS = 16;
const PIXELS = (() => {
  let a = 11;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: { x: number; y: number; o: number; teal: boolean }[] = [];
  for (let x = 0; x < COLS; x++) {
    /* columns grow from the bottom, so no pixel floats */
    const h = Math.round((0.2 + 0.8 * rnd() * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.55)))) * ROWS);
    for (let r = 0; r < h; r++) out.push({ x, y: ROWS - 1 - r, o: Number((0.05 + 0.17 * (1 - r / ROWS) * (0.6 + 0.4 * rnd())).toFixed(3)), teal: r === h - 1 && rnd() < 0.4 });
  }
  return out;
})();

export default function Login({ onIn }: { onIn: (token: string, user: User) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api<{ token: string; user: User }>("/api/auth/login", { method: "POST", json: { username: username.trim(), password } });
      onIn(r.token, r.user);
    } catch (err) {
      setError(errText(err));
      setBusy(false);
    }
  };

  return (
    <main className="adm-login">
      <form className="adm-login__form" onSubmit={submit}>
        <Link className="adm-brand" href="/" aria-label="sudo studio — صفحه‌ی اصلی">
          <BoxMark tone="auto" />
          <span>sudo studio</span>
        </Link>
        <div>
          <h1>ورود به پنل</h1>
          <p>با نام کاربری و رمزی که مدیر سامانه به شما داده وارد شوید.</p>
        </div>
        <Field label="نام کاربری">
          <Text value={username} onChange={setUsername} dir="ltr" required autoComplete="username" />
        </Field>
        <Field label="رمز عبور">
          <Password value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        {error && (
          <p className="adm-note is-err" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="rd-btn rd-btn--primary rd-btn--md" disabled={busy}>
          {busy ? "در حال ورود…" : "ورود"}
        </button>
      </form>

      <div className="adm-login__art" aria-hidden="true">
        <div className="adm-login__term" dir="ltr">
          <p>
            <b>$</b> sudo login
          </p>
          <p className="is-dim">superuser do</p>
          <p>
            <b>$</b> <i />
          </p>
        </div>
        <BoxMark tone="light" className="adm-login__mark" />
        <svg className="adm-login__px" viewBox={`0 0 ${COLS} ${ROWS}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
          {PIXELS.map((p) => (
            <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={1.02} height={1.02} fill={p.teal ? "#41cddd" : "#ffffff"} fillOpacity={p.teal ? 0.9 : p.o} />
          ))}
        </svg>
      </div>
    </main>
  );
}
