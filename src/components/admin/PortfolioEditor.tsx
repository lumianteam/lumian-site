"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { memberTitle } from "@/lib/seo";
import { useFeedback, useUnsaved } from "./feedback";
import { Field, ImageUpload, LField, ListEditor, Loading, PanelHead, Problem, SaveBar, Tags, Text, Toggle, errText } from "./fields";
import Icon from "./Icon";
import SerpPreview from "./SerpPreview";
import { SOCIALS, socialHref } from "@/data/socials";
import { emptyL, type Job, type PortfolioData, type PortfolioOut, type Skill, type TermLine } from "./types";

/* Edit one portfolio — the member's own (/api/me/portfolio) or, for the
   admin, anyone's (/api/users/:id/portfolio). */
export default function PortfolioEditor({ token, path, title, onBack }: { token: string; path: string; title: string; onBack?: () => void }) {
  const { toast, leave } = useFeedback();
  const [p, setP] = useState<PortfolioOut | null>(null);
  const [saved, setSaved] = useState<PortfolioOut | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dirty = JSON.stringify(p) !== JSON.stringify(saved);
  useUnsaved(dirty);

  useEffect(() => {
    let on = true;
    api<PortfolioOut>(path, { token })
      .then((r) => {
        if (!on) return;
        setP(r);
        setSaved(r);
      })
      .catch((e) => on && setLoadErr(errText(e)));
    return () => {
      on = false;
    };
  }, [path, token]);

  const back = onBack && { label: "کاربران", go: async () => (await leave()) && onBack() };

  if (loadErr || !p || !saved) {
    return (
      <section className="adm-panel">
        <PanelHead title={title} back={back} />
        {loadErr ? <Problem text={loadErr} /> : <Loading />}
      </section>
    );
  }

  const d = p.data;
  const set = (patch: Partial<PortfolioData>) => setP({ ...p, data: { ...d, ...patch } });
  const member = (patch: Partial<PortfolioData["member"]>) => set({ member: { ...d.member, ...patch } });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const next = await api<PortfolioOut>(path, { method: "PUT", token, json: { slug: p.slug, published: p.published, data: d } });
      setP(next);
      setSaved(next);
      toast(next.published ? "ذخیره شد؛ تا نیم دقیقه‌ی دیگر روی سایت می‌آید" : "پیش‌نویس ذخیره شد");
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="adm-panel is-wide" onSubmit={save}>
      <PanelHead
        title={title}
        back={back}
        tools={
          <>
            {saved.published && (
              <a className="adm-mini" href={`/team/${saved.slug}`} target="_blank" rel="noreferrer">
                <Icon name="eye" />
                دیدن صفحه
              </a>
            )}
            <Toggle checked={p.published} onChange={(published) => setP({ ...p, published })} label={p.published ? "منتشر شده" : "پیش‌نویس"} />
          </>
        }
      >
        هر متن یک نسخه‌ی فارسی و یک نسخه‌ی انگلیسی دارد.
      </PanelHead>

      <div className="adm-editor">
        <div className="adm-editor__main">
          <fieldset className="adm-card adm-grid">
            <legend>معرفی</legend>
            <ImageUpload label="عکس پروفایل" aspect={10 / 7} token={token} value={d.photo} onChange={(photo) => set({ photo })} />
            <Field label="آدرس صفحه" hint="حروف کوچک انگلیسی و خط تیره">
              <Text value={p.slug} onChange={(slug) => setP({ ...p, slug })} dir="ltr" />
            </Field>
            <LField label="نام" value={d.member.name} onChange={(name) => member({ name })} />
            <LField label="نقش" value={d.member.role} onChange={(role) => member({ role })} hint="مثلاً «طراح محصول»" />
            <LField label="معرفی کوتاه (کارت تیم)" value={d.member.bio} onChange={(bio) => member({ bio })} multiline rows={2} />
            <Field label="حروف اول نام" hint="برای وقتی عکس نیست — مثلاً SA">
              <Text value={d.member.initials} onChange={(initials) => member({ initials: initials.slice(0, 4) })} dir="ltr" />
            </Field>
            <Field label="رنگ شخصی">
              <span className="adm-color">
                <input type="color" value={d.member.accent} onChange={(e) => member({ accent: e.target.value })} />
                <Text value={d.member.accent} onChange={(accent) => member({ accent })} dir="ltr" />
              </span>
            </Field>
          </fieldset>

          <fieldset className="adm-card adm-grid">
            <legend>صفحه‌ی پورتفولیو</legend>
            <LField label="تیتر" value={d.headline} onChange={(headline) => set({ headline })} multiline rows={2} hint="نسخه‌ی فارسی همان توضیحی است که گوگل زیر عنوان نشان می‌دهد." />
            <LField label="درباره‌ی من" value={d.about} onChange={(about) => set({ about })} multiline rows={5} />
            <LField label="محل زندگی" value={d.location} onChange={(location) => set({ location })} />
            <Field label="از سال" hint="مثلاً 2019">
              <Text value={d.since} onChange={(since) => set({ since })} dir="ltr" />
            </Field>
            <Field label="آماده‌ی همکاری">
              <Toggle checked={d.available} onChange={(available) => set({ available })} label={d.available ? "بله، پذیرای پروژه" : "فعلاً نه"} />
            </Field>
            {d.pillars.map((pl, i) => (
              <LField
                key={i}
                label={`ویژگی ${(i + 1).toLocaleString("fa-IR")}`}
                value={pl}
                onChange={(v) => set({ pillars: d.pillars.map((x, j) => (j === i ? v : x)) })}
              />
            ))}
            <LField label="جمله‌ی پایانی" value={d.quote} onChange={(quote) => set({ quote })} multiline rows={2} />
          </fieldset>

          <fieldset className="adm-card adm-grid">
            <legend>مهارت‌ها و ابزار</legend>
            <ListEditor<Skill>
              label="گروه‌های مهارت"
              items={d.skills}
              onChange={(skills) => set({ skills })}
              make={() => ({ group: emptyL(), items: [] })}
              render={(s, put) => (
                <div className="adm-grid">
                  <LField label="نام گروه" value={s.group} onChange={(group) => put({ ...s, group })} />
                  <Field label="مهارت‌ها" hint="با ویرگول جدا کنید" wide>
                    <Tags value={s.items} onChange={(items) => put({ ...s, items })} />
                  </Field>
                </div>
              )}
            />
            <Field label="ابزارها" hint="با ویرگول جدا کنید — Figma، React، …" wide>
              <Tags value={d.tools} onChange={(tools) => set({ tools })} />
            </Field>
          </fieldset>

          <fieldset className="adm-card adm-grid">
            <legend>سابقه‌ی کاری</legend>
            <ListEditor<Job>
              label="سوابق"
              items={d.experience}
              onChange={(experience) => set({ experience })}
              make={() => ({ period: "", title: emptyL(), place: emptyL(), note: emptyL() })}
              render={(j, put) => (
                <div className="adm-grid">
                  <Field label="بازه" hint="مثلاً 2021 — اکنون">
                    <Text value={j.period} onChange={(period) => put({ ...j, period })} dir="ltr" />
                  </Field>
                  <LField label="عنوان" value={j.title} onChange={(title) => put({ ...j, title })} />
                  <LField label="کجا" value={j.place} onChange={(place) => put({ ...j, place })} />
                  <LField label="توضیح" value={j.note} onChange={(note) => put({ ...j, note })} multiline rows={2} />
                </div>
              )}
            />
          </fieldset>

          <fieldset className="adm-card adm-grid">
            <legend>ترمینال «الان روی چه کار می‌کنم»</legend>
            <Field label="دستور" hint="مثلاً cat now.md">
              <Text value={d.terminal.command} onChange={(command) => set({ terminal: { ...d.terminal, command } })} dir="ltr" />
            </Field>
            <ListEditor<TermLine>
              label="خط‌ها"
              items={d.terminal.lines}
              onChange={(lines) => set({ terminal: { ...d.terminal, lines } })}
              make={() => ({ label: emptyL(), value: emptyL() })}
              render={(t, put) => (
                <div className="adm-grid">
                  <LField label="برچسب" value={t.label} onChange={(label) => put({ ...t, label })} />
                  <LField label="مقدار" value={t.value} onChange={(value) => put({ ...t, value })} />
                </div>
              )}
            />
          </fieldset>

          <fieldset className="adm-card adm-grid">
            <legend>شبکه‌های اجتماعی و راه‌های ارتباط</legend>
            <p className="adm-field__hint is-wide">هر کدام را که دارید پر کنید — فقط آیدی کافی است، لینک کامل هم قبول است. خالی‌ها روی صفحه نمایش داده نمی‌شوند.</p>
            {SOCIALS.map(({ key, label, hint }) => {
              const v = d.links[key] ?? "";
              const href = socialHref(key, v);
              return (
                <Field key={key} label={label} hint={href ? `→ ${href.replace(/^mailto:/, "")}` : hint}>
                  <Text value={v} onChange={(nv) => set({ links: { ...d.links, [key]: nv.trim() ? nv : null } })} dir="ltr" placeholder={key === "website" ? "example.com" : key === "whatsapp" ? "0912…" : key === "email" ? "name@example.com" : "@id"} />
                </Field>
              );
            })}
          </fieldset>

        </div>
        <aside className="adm-editor__side">
          <SerpPreview title={memberTitle(d.member.name, d.member.role)} description={d.headline.fa} path={`/team/${p.slug}`} />
        </aside>
      </div>

      <SaveBar saving={saving} dirty={dirty} error={error} label="ذخیره‌ی پورتفولیو" />
    </form>
  );
}
