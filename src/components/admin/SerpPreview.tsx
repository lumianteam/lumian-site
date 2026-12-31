"use client";

import { SITE_NAME_FA, SITE_URL } from "@/lib/seo";
import { faNum } from "./types";

/* How a page will look in Google's results, built from the same text the
   page's <title> and description use (src/lib/seo.ts). Google cuts by width,
   not by letters, so the limits are the usual safe ones. */
const TITLE_MAX = 60;
const DESC = { min: 70, max: 160 };

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export default function SerpPreview({ title, description, path }: { title: string; description: string; path: string }) {
  const full = title.trim() ? `${title} | ${SITE_NAME_FA}` : "";
  const desc = description.trim();
  const t = !full ? "هنوز نامی ننوشته‌اید" : full.length > TITLE_MAX ? "بلند است؛ آخرش بریده می‌شود" : "اندازه‌ی خوبی دارد";
  const d = !desc ? "هنوز خلاصه‌ای ننوشته‌اید" : desc.length < DESC.min ? "کوتاه است؛ کمی کامل‌ترش کنید" : desc.length > DESC.max ? "بلند است؛ آخرش بریده می‌شود" : "اندازه‌ی خوبی دارد";
  const okT = !!full && full.length <= TITLE_MAX;
  const okD = desc.length >= DESC.min && desc.length <= DESC.max;

  return (
    <div className="adm-card adm-serp">
      <h2 className="adm-card__title">در نتایج گوگل</h2>
      <div className="adm-serp__card">
        <span dir="ltr">
          {SITE_URL.replace(/^https?:\/\//, "")}
          {path.replace(/\//g, " › ")}
        </span>
        <b>{full ? cut(full, TITLE_MAX + 4) : "عنوان صفحه"}</b>
        <p>{desc ? cut(desc, DESC.max) : "خلاصه‌ی صفحه اینجا دیده می‌شود."}</p>
      </div>
      <dl>
        <div className={okT ? "is-ok" : undefined}>
          <dt>عنوان</dt>
          <dd>{t}</dd>
          <dd>{faNum(full.length)} نویسه</dd>
        </div>
        <div className={okD ? "is-ok" : undefined}>
          <dt>توضیح</dt>
          <dd>{d}</dd>
          <dd>{faNum(desc.length)} نویسه</dd>
        </div>
      </dl>
    </div>
  );
}
