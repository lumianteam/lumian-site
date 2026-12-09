/* The apps a team member can link from their portfolio. In the panel they
   type just an ID (@name, a phone number…) or paste a full link; `socialHref`
   turns either into the address the button opens. */
export const SOCIALS = [
  { key: "telegram", label: "Telegram", hint: "آیدی تلگرام، مثلاً @sara" },
  { key: "instagram", label: "Instagram", hint: "آیدی اینستاگرام، مثلاً sara.design" },
  { key: "linkedin", label: "LinkedIn", hint: "آیدی پروفایل یا لینک کامل" },
  { key: "github", label: "GitHub", hint: "نام کاربری گیت‌هاب" },
  { key: "x", label: "X (Twitter)", hint: "آیدی ایکس، مثلاً @sara" },
  { key: "dribbble", label: "Dribbble", hint: "نام کاربری دریبل" },
  { key: "behance", label: "Behance", hint: "نام کاربری بیهنس" },
  { key: "youtube", label: "YouTube", hint: "آیدی کانال، مثلاً @sara" },
  { key: "whatsapp", label: "WhatsApp", hint: "شماره، مثلاً 09121234567" },
  { key: "email", label: "Email", hint: "ایمیل" },
  { key: "website", label: "وب‌سایت", hint: "آدرس سایت، مثلاً sara.com" },
] as const;

export type SocialKey = (typeof SOCIALS)[number]["key"];

const BASE: Partial<Record<SocialKey, string>> = {
  telegram: "https://t.me/",
  instagram: "https://instagram.com/",
  linkedin: "https://www.linkedin.com/in/",
  github: "https://github.com/",
  x: "https://x.com/",
  dribbble: "https://dribbble.com/",
  behance: "https://www.behance.net/",
  youtube: "https://www.youtube.com/@",
};

/** an ID or a link → the address to open (null when empty) */
export function socialHref(key: SocialKey, raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (key === "email") return `mailto:${v.replace(/^mailto:/i, "")}`;
  if (key === "whatsapp") {
    let d = v.replace(/\D/g, "");
    if (d.startsWith("00")) d = d.slice(2);
    else if (d.startsWith("0")) d = `98${d.slice(1)}`; // Iranian numbers: 0912… → 98912…
    return d ? `https://wa.me/${d}` : null;
  }
  if (key === "website") return `https://${v.replace(/^\/+/, "")}`;
  /* a bare domain-ish link like instagram.com/sara */
  if (/^[\w.-]+\.[a-z]{2,}\//i.test(v)) return `https://${v}`;
  return `${BASE[key]}${v.replace(/^@/, "")}`;
}
