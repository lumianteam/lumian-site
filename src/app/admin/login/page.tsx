"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import LogoMark from "@/components/ui/LogoMark";
import { api, auth } from "@/components/admin/api";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api<{ access_token: string; username: string }>(
        "/api/auth/login",
        { method: "POST", json: { username, password } },
      );
      auth.set(res.access_token, res.username);
      router.replace("/admin");
    } catch (err) {
      const status = (err as { status?: number }).status;
      setError(
        status === 401
          ? "نام کاربری یا رمز عبور اشتباه است."
          : "اتصال به سرور برقرار نشد. از روشن بودن بک‌اند مطمئن شوید.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-login">
      <form className="adm-card adm-login__card" onSubmit={submit}>
        <div className="adm-brand adm-brand--center">
          <LogoMark size={34} />
          <div>
            <b>sudo studio</b>
            <small>ورود به پنل مدیریت</small>
          </div>
        </div>
        <label className="adm-label">
          نام کاربری
          <input
            className="adm-input"
            dir="ltr"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label className="adm-label">
          رمز عبور
          <input
            className="adm-input"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="adm-error">{error}</p>}
        <button className="adm-btn adm-btn--primary w-full" disabled={busy}>
          {busy ? "در حال ورود…" : "ورود"}
        </button>
      </form>
    </div>
  );
}
