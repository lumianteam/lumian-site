/* The studio's service pages (/services/…): the short facts every part of the
   site needs — menu, footer, home cards, project pages, sitemap, schema. The
   long copy of each page lives in serviceContent.ts, so it never ends up in
   the bundle of pages that only link here.

   One page per search intent: before adding a page, check that no existing
   one already answers the same question (two pages on one phrase compete
   with each other in Google). */
type L = { fa: string; en: string };

export type ServiceIcon = "browser" | "building" | "cart" | "code" | "gear" | "app" | "panel" | "pen" | "bot" | "chart" | "shield" | "tag";

export type Service = {
  slug: string;
  icon: ServiceIcon;
  /** the command on the page's terminal */
  cmd: string;
  name: L;
  short: L;
  /** portfolio projects that show this kind of work */
  works: string[];
  related: string[];
};

export const SERVICES: Service[] = [
  {
    slug: "web-design",
    icon: "browser",
    cmd: "sudo build website",
    name: { fa: "طراحی سایت", en: "Website design" },
    short: { fa: "ساخت وب‌سایت اختصاصی، سریع و واکنش‌گرا؛ از طراحی صفحه‌ها تا انتشار.", en: "Custom, fast, responsive websites, from the first sketch to launch." },
    works: ["vakilvakil", "tog-academy", "discant"],
    related: ["corporate-website", "online-store", "website-cost", "ui-ux-design"],
  },
  {
    slug: "corporate-website",
    icon: "building",
    cmd: "sudo build website --company",
    name: { fa: "طراحی سایت شرکتی", en: "Company websites" },
    short: { fa: "سایت معرفی برای شرکت‌ها که خدمات را روشن می‌گوید و تماس می‌گیرد.", en: "A site that explains what your company does and brings in enquiries." },
    works: ["discant", "pet-online", "buddy"],
    related: ["web-design", "seo", "website-support", "website-cost"],
  },
  {
    slug: "online-store",
    icon: "cart",
    cmd: "sudo build store",
    name: { fa: "طراحی فروشگاه اینترنتی", en: "Online stores" },
    short: { fa: "سایت فروشگاهی با سبد خرید، درگاه پرداخت و پنل مدیریت سفارش.", en: "Stores with a cart, online payment and an order panel." },
    works: ["tog-academy", "pishfactor", "game-account-bot"],
    related: ["web-design", "admin-panel", "seo", "website-cost"],
  },
  {
    slug: "web-development",
    icon: "code",
    cmd: "sudo deploy web --prod",
    name: { fa: "برنامه‌نویسی وب‌سایت", en: "Web development" },
    short: { fa: "فرانت‌اند، بک‌اند و API با React، Next.js، Python و Laravel.", en: "Front end, back end and APIs with React, Next.js, Python and Laravel." },
    works: ["vakilvakil", "buddy", "tennisor"],
    related: ["custom-software", "web-app", "admin-panel", "web-design"],
  },
  {
    slug: "custom-software",
    icon: "gear",
    cmd: "sudo compile software",
    name: { fa: "برنامه‌نویسی و نرم‌افزار اختصاصی", en: "Custom software" },
    short: { fa: "سفارش برنامه‌نویسی سامانه‌ای که دقیقاً مطابق روند کار شما ساخته می‌شود.", en: "Software built around the way your team already works." },
    works: ["rahdari", "atrak", "salamatab"],
    related: ["admin-panel", "web-app", "web-development", "telegram-bot"],
  },
  {
    slug: "web-app",
    icon: "app",
    cmd: "sudo ship webapp",
    name: { fa: "طراحی وب‌اپلیکیشن", en: "Web apps & platforms" },
    short: { fa: "پلتفرم رزرو، بازارچه و محصول آنلاین که روی مرورگر و موبایل اجرا می‌شود.", en: "Booking platforms, marketplaces and online products for browser and phone." },
    works: ["tennisor", "pet-online", "vakilvakil"],
    related: ["custom-software", "web-development", "ui-ux-design", "admin-panel"],
  },
  {
    slug: "admin-panel",
    icon: "panel",
    cmd: "sudo open dashboard",
    name: { fa: "طراحی پنل مدیریت و داشبورد", en: "Admin panels & dashboards" },
    short: { fa: "پنل مدیریت اختصاصی برای سفارش، انبار، قرارداد و گزارش.", en: "Custom panels for orders, stock, contracts and reports." },
    works: ["rahdari", "atrak", "game-account-bot"],
    related: ["custom-software", "web-app", "online-store", "telegram-bot"],
  },
  {
    slug: "ui-ux-design",
    icon: "pen",
    cmd: "sudo design interface",
    name: { fa: "طراحی UI/UX", en: "UI/UX design" },
    short: { fa: "طراحی رابط و تجربه‌ی کاربری برای سایت، اپلیکیشن و پنل.", en: "Interface and experience design for sites, apps and panels." },
    works: ["buddy", "tennisor", "pet-online"],
    related: ["web-design", "web-app", "admin-panel", "web-development"],
  },
  {
    slug: "telegram-bot",
    icon: "bot",
    cmd: "sudo deploy bot --telegram",
    name: { fa: "ساخت ربات تلگرام و اتوماسیون", en: "Telegram bots & automation" },
    short: { fa: "ربات فروش و پشتیبانی، و ابزارهایی که کار تکراری را خودکار می‌کنند.", en: "Sales and support bots, and tools that take over repetitive work." },
    works: ["game-account-bot", "pishfactor", "tog-academy"],
    related: ["admin-panel", "custom-software", "online-store", "website-support"],
  },
  {
    slug: "seo",
    icon: "chart",
    cmd: "sudo optimize site",
    name: { fa: "سئو و بهینه‌سازی سایت", en: "Technical SEO & speed" },
    short: { fa: "سئوی فنی، افزایش سرعت و ساختار درست برای دیده‌شدن در گوگل.", en: "Technical SEO, speed and a structure Google can read." },
    works: ["vakilvakil", "pet-online", "tog-academy"],
    related: ["web-design", "website-support", "corporate-website", "online-store"],
  },
  {
    slug: "website-support",
    icon: "shield",
    cmd: "sudo watch uptime",
    name: { fa: "پشتیبانی و نگهداری سایت", en: "Website support" },
    short: { fa: "هاست، دامنه، به‌روزرسانی، رفع خطا و توسعه‌ی سایت بعد از انتشار.", en: "Hosting, domains, updates, fixes and new features after launch." },
    works: ["tog-academy", "atrak", "salamatab"],
    related: ["seo", "web-development", "web-design", "website-cost"],
  },
  {
    slug: "website-cost",
    icon: "tag",
    cmd: "sudo estimate project",
    name: { fa: "هزینه‌ی طراحی سایت", en: "What a website costs" },
    short: { fa: "قیمت طراحی سایت به چه چیزهایی بستگی دارد و چطور برآورد دقیق بگیرید.", en: "What drives the price of a website, and how to get a firm estimate." },
    works: ["discant", "tog-academy", "rahdari"],
    related: ["web-design", "corporate-website", "online-store", "custom-software"],
  },
];

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug);

/** the services a project is an example of (shown on its page) */
export const servicesOf = (project: string) => SERVICES.filter((s) => s.works.includes(project) && s.slug !== "website-cost");
