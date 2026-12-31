"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useFeedback } from "./feedback";
import { Field, PanelHead, Password, SaveBar, errText } from "./fields";
import type { User } from "./types";

export default function Account({ token, me }: { token: string; me: User }) {
  const { toast } = useFeedback();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api("/api/auth/password", { method: "POST", token, json: { current, new: next } });
      setCurrent("");
      setNext("");
      toast("رمز عوض شد");
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="adm-panel is-narrow">
      <PanelHead title="حساب من">
        با نام کاربری <b dir="ltr">@{me.username}</b> وارد شده‌اید.
      </PanelHead>
      <form className="adm-card adm-grid" onSubmit={submit}>
        <h2 className="adm-card__title is-wide">تغییر رمز عبور</h2>
        <Field label="رمز فعلی">
          <Password value={current} onChange={setCurrent} autoComplete="current-password" />
        </Field>
        <Field label="رمز تازه" hint="حداقل ۸ نویسه">
          <Password value={next} onChange={setNext} minLength={8} autoComplete="new-password" />
        </Field>
        <SaveBar saving={saving} error={error} label="تغییر رمز" />
      </form>
    </section>
  );
}
