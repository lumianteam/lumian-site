"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Field, LField, Password, SaveBar, Text, errText } from "./fields";
import PortfolioEditor from "./PortfolioEditor";
import { emptyL, when, type L, type Role, type User } from "./types";

/* Accounts: add, switch off, reset passwords, edit someone's portfolio. */
export default function UsersPanel({ token, me }: { token: string; me: User }) {
  const [users, setUsers] = useState<User[] | null>(null);
  const [err, setErr] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [resetting, setResetting] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setUsers(await api<User[]>("/api/users", { token }));
    } catch (e) {
      setErr(errText(e));
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on open
    load();
  }, [load]);

  const patch = async (u: User, body: { is_active?: boolean; role?: Role; password?: string }) => {
    try {
      const next = await api<User>(`/api/users/${u.id}`, { method: "PATCH", json: body, token });
      setUsers((us) => us?.map((x) => (x.id === u.id ? next : x)) ?? null);
      return true;
    } catch (e) {
      alert(errText(e));
      return false;
    }
  };

  const remove = async (u: User) => {
    if (!confirm(`حساب «${u.username}» و پورتفولیوی او برای همیشه حذف شود؟ این کار برگشت‌پذیر نیست.`)) return;
    try {
      await api(`/api/users/${u.id}`, { method: "DELETE", token });
      setUsers((us) => us?.filter((x) => x.id !== u.id) ?? null);
    } catch (e) {
      alert(errText(e));
    }
  };

  if (editing) {
    return (
      <PortfolioEditor
        token={token}
        path={`/api/users/${editing.id}/portfolio`}
        title={`پورتفولیوی ${editing.name?.fa || editing.username}`}
        onBack={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  return (
    <section className="adm-panel">
      <header className="adm-panel__head">
        <div>
          <h2>کاربران</h2>
          <p>هر عضو تیم با نام کاربری و رمز خودش وارد می‌شود و پورتفولیویش را کامل می‌کند.</p>
        </div>
        <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" onClick={() => setAdding((a) => !a)}>
          {adding ? "بستن" : "+ کاربر جدید"}
        </button>
      </header>

      {adding && (
        <NewUser
          token={token}
          onDone={(u) => {
            setUsers((us) => [...(us ?? []), u]);
            setAdding(false);
          }}
        />
      )}

      {err && <p className="adm-status is-err">{err}</p>}
      {users === null && !err && <p className="adm-empty">در حال بارگذاری…</p>}

      <div className="adm-table" role="table">
        {users?.map((u) => (
          <div key={u.id} className={`adm-user${u.is_active ? "" : " is-off"}`} role="row">
            <div className="adm-user__who" role="cell">
              <span className="adm-avatar" aria-hidden="true">
                {(u.name?.fa || u.username).slice(0, 1)}
              </span>
              <div>
                <b>{u.name?.fa || u.username}</b>
                <span dir="ltr">
                  @{u.username}
                  {u.slug ? ` · /team/${u.slug}` : ""}
                </span>
              </div>
            </div>
            <div role="cell">
              <span className={`adm-badge ${u.role === "admin" ? "is-won" : "is-contacted"}`}>{u.role === "admin" ? "مدیر" : "عضو تیم"}</span>
              {!u.is_active && <span className="adm-badge is-lost">غیرفعال</span>}
            </div>
            <div className="adm-user__last" role="cell">
              {u.last_login ? `آخرین ورود: ${when(u.last_login)}` : "هنوز وارد نشده"}
            </div>
            <div className="adm-user__tools" role="cell">
              {u.role === "member" && (
                <button type="button" className="adm-mini" onClick={() => setEditing(u)}>
                  پورتفولیو
                </button>
              )}
              <button type="button" className="adm-mini" aria-expanded={resetting === u.id} onClick={() => setResetting(resetting === u.id ? null : u.id)}>
                {resetting === u.id ? "بستن" : "رمز جدید"}
              </button>
              {u.id !== me.id && (
                <>
                  <button type="button" className="adm-mini" onClick={() => patch(u, { is_active: !u.is_active })}>
                    {u.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}
                  </button>
                  <button type="button" className="adm-mini is-danger" onClick={() => remove(u)}>
                    حذف
                  </button>
                </>
              )}
            </div>
            {resetting === u.id && <ResetPassword user={u} token={token} onDone={() => setResetting(null)} />}
          </div>
        ))}
      </div>
    </section>
  );
}

function NewUser({ token, onDone }: { token: string; onDone: (u: User) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [slug, setSlug] = useState("");
  const [name, setName] = useState<L>(emptyL());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const u = await api<User>("/api/users", {
        method: "POST",
        token,
        json: { username: username.trim(), password, role, slug: role === "member" ? slug.trim() || null : null, name },
      });
      onDone(u);
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="adm-card adm-grid" onSubmit={submit}>
      <Field label="نام کاربری" hint="حروف انگلیسی، عدد، نقطه یا خط تیره">
        <Text value={username} onChange={setUsername} dir="ltr" required minLength={3} autoComplete="off" />
      </Field>
      <Field label="رمز عبور" hint="حداقل ۸ نویسه — بعد از اولین ورود عوضش کنند">
        <Text value={password} onChange={setPassword} dir="ltr" type="text" required minLength={8} autoComplete="new-password" />
      </Field>
      <Field label="نقش">
        <select className="adm-input" value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="member">عضو تیم (پورتفولیو دارد)</option>
          <option value="admin">مدیر سامانه</option>
        </select>
      </Field>
      {role === "member" && (
        <Field label="آدرس پورتفولیو" hint="مثلاً sara-ahmadi → /team/sara-ahmadi (خالی = نام کاربری)">
          <Text value={slug} onChange={setSlug} dir="ltr" placeholder="sara-ahmadi" />
        </Field>
      )}
      <LField label="نام نمایشی" value={name} onChange={setName} />
      <SaveBar saving={saving} error={error} label="ساخت حساب" />
    </form>
  );
}

/* the admin sets a new password for someone who forgot theirs */
function ResetPassword({ user, token, onDone }: { user: User; token: string; onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api(`/api/users/${user.id}`, { method: "PATCH", json: { password: pw }, token });
      setMsg(`رمز تازه‌ی «${user.username}» ثبت شد — امن به دستش برسانید.`);
      setTimeout(onDone, 2500);
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };
  return (
    <form className="adm-reset" onSubmit={submit}>
      <Field label={`رمز تازه برای @${user.username}`} hint="حداقل ۸ نویسه. رمز قبلی دیگر کار نمی‌کند.">
        <Password value={pw} onChange={setPw} minLength={8} autoComplete="new-password" />
      </Field>
      <SaveBar saving={saving} msg={msg} error={error} label="ثبت رمز جدید" />
    </form>
  );
}
