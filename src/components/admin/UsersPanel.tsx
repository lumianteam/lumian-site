"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useFeedback } from "./feedback";
import { Empty, Field, LField, Loading, PanelHead, Password, Problem, SaveBar, SearchBox, Text, errText } from "./fields";
import Icon from "./Icon";
import PortfolioEditor from "./PortfolioEditor";
import { emptyL, when, type L, type Role, type User } from "./types";

/* Accounts: add, switch off, reset passwords, edit someone's portfolio. */
export default function UsersPanel({ token, me, create }: { token: string; me: User; create?: boolean }) {
  const { toast, ask } = useFeedback();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[] | null>(null);
  const [err, setErr] = useState("");
  const [adding, setAdding] = useState(!!create);
  const [editing, setEditing] = useState<User | null>(null);
  const [resetting, setResetting] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setUsers(await api<User[]>("/api/users", { token }));
      setErr("");
    } catch (e) {
      setErr(errText(e));
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on open
    load();
  }, [load]);

  const nameOf = (u: User) => u.name?.fa || u.username;

  const setActive = async (u: User, is_active: boolean) => {
    if (!is_active && !(await ask({ title: `حساب «${nameOf(u)}» غیرفعال شود؟`, body: "دیگر نمی‌تواند وارد پنل شود و پورتفولیویش از سایت برداشته می‌شود. هر وقت بخواهید دوباره فعالش می‌کنید.", ok: "غیرفعال کردن", danger: true }))) return;
    try {
      const next = await api<User>(`/api/users/${u.id}`, { method: "PATCH", json: { is_active }, token });
      setUsers((us) => us?.map((x) => (x.id === u.id ? next : x)) ?? null);
      toast(is_active ? "حساب فعال شد" : "حساب غیرفعال شد");
    } catch (e) {
      toast(errText(e), "err");
    }
  };

  const remove = async (u: User) => {
    if (!(await ask({ title: `حساب «${nameOf(u)}» حذف شود؟`, body: "حساب و پورتفولیوی او برای همیشه پاک می‌شود و برگشتی ندارد.", ok: "حذف حساب", danger: true }))) return;
    try {
      await api(`/api/users/${u.id}`, { method: "DELETE", token });
      setUsers((us) => us?.filter((x) => x.id !== u.id) ?? null);
      toast("حساب حذف شد");
    } catch (e) {
      toast(errText(e), "err");
    }
  };

  if (editing) {
    return (
      <PortfolioEditor
        token={token}
        path={`/api/users/${editing.id}/portfolio`}
        title={`پورتفولیوی ${nameOf(editing)}`}
        onBack={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  const words = query.trim().toLowerCase();
  const shown = users?.filter((u) => !words || [u.username, u.name?.fa, u.name?.en, u.slug].some((s) => s?.toLowerCase().includes(words)));

  return (
    <section className="adm-panel">
      <PanelHead
        title="کاربران"
        tools={
          <button type="button" className={adding ? "adm-mini" : "rd-btn rd-btn--primary rd-btn--sm"} aria-expanded={adding} onClick={() => setAdding((a) => !a)}>
            <Icon name={adding ? "close" : "plus"} />
            {adding ? "بستن فرم" : "کاربر جدید"}
          </button>
        }
      >
        هر عضو تیم با نام کاربری و رمز خودش وارد می‌شود و پورتفولیویش را کامل می‌کند.
      </PanelHead>

      {adding && (
        <NewUser
          token={token}
          onDone={(u) => {
            setUsers((us) => [...(us ?? []), u]);
            setAdding(false);
            toast(`حساب «${u.username}» ساخته شد`);
          }}
        />
      )}

      {err && <Problem text={err} retry={load} />}
      {users === null && !err && <Loading />}
      {!!users && users.length > 5 && (
        <div className="adm-bar">
          <SearchBox value={query} onChange={setQuery} label="جستجوی نام یا نام کاربری" />
        </div>
      )}
      {shown?.length === 0 && <Empty title="کسی پیدا نشد">عبارت جستجو را عوض کنید.</Empty>}

      {!!shown?.length && (
        <ul className="adm-users">
          {shown.map((u) => (
            <li key={u.id} className={`adm-user${u.is_active ? "" : " is-off"}`}>
              <div className="adm-user__who">
                <span className="adm-avatar" aria-hidden="true">
                  {nameOf(u).slice(0, 1)}
                </span>
                <div>
                  <b>{nameOf(u)}</b>
                  <span dir="ltr">@{u.username}</span>
                </div>
              </div>
              <div className="adm-user__tags">
                <span className={`adm-badge ${u.role === "admin" ? "is-new" : "is-lost"}`}>{u.role === "admin" ? "مدیر" : "عضو تیم"}</span>
                {!u.is_active && <span className="adm-badge is-off">غیرفعال</span>}
              </div>
              <span className="adm-user__last">{u.last_login ? `آخرین ورود: ${when(u.last_login)}` : "هنوز وارد نشده"}</span>
              <div className="adm-user__tools">
                {u.role === "member" && (
                  <button type="button" className="adm-mini" onClick={() => setEditing(u)}>
                    <Icon name="card" />
                    پورتفولیو
                  </button>
                )}
                <button type="button" className="adm-icon" aria-expanded={resetting === u.id} aria-label={`رمز تازه برای ${nameOf(u)}`} title="رمز تازه" onClick={() => setResetting(resetting === u.id ? null : u.id)}>
                  <Icon name="key" />
                </button>
                {u.id !== me.id && (
                  <>
                    <button type="button" className="adm-icon" aria-label={`${u.is_active ? "غیرفعال کردن" : "فعال کردن"} ${nameOf(u)}`} title={u.is_active ? "غیرفعال کردن" : "فعال کردن"} onClick={() => setActive(u, !u.is_active)}>
                      <Icon name="power" />
                    </button>
                    <button type="button" className="adm-icon is-danger" aria-label={`حذف ${nameOf(u)}`} title="حذف" onClick={() => remove(u)}>
                      <Icon name="trash" />
                    </button>
                  </>
                )}
              </div>
              {resetting === u.id && (
                <ResetPassword
                  user={u}
                  token={token}
                  onDone={() => {
                    setResetting(null);
                    toast(`رمز تازه‌ی «${u.username}» ثبت شد. امن به دستش برسانید.`);
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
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
      <h2 className="adm-card__title is-wide">کاربر جدید</h2>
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
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api(`/api/users/${user.id}`, { method: "PATCH", json: { password: pw }, token });
      onDone();
    } catch (err) {
      setError(errText(err));
      setSaving(false);
    }
  };
  return (
    <form className="adm-reset" onSubmit={submit}>
      <Field label={`رمز تازه برای @${user.username}`} hint="حداقل ۸ نویسه. رمز قبلی دیگر کار نمی‌کند.">
        <Password value={pw} onChange={setPw} minLength={8} autoComplete="new-password" />
      </Field>
      <SaveBar saving={saving} error={error} label="ثبت رمز تازه" />
    </form>
  );
}
