/* Personal portfolios — one per team member, shown at /team/[slug].

   PLACEHOLDER DATA: everything below (headlines, experience, links…)
   is sample content until each person fills in their own profile. The page
   only reads portfolios through `getPortfolio` / `portfolioSlugs`, so when a
   backend arrives, swap these two functions for API calls (and make the
   page fetch) — the `Portfolio` shape is the contract the page renders. */
import { TEAM, type TeamMember } from "./teamMembers";
import type { SocialKey } from "./socials";

export type L = { fa: string; en: string };

export type Portfolio = {
  /** URL segment: /team/<slug> */
  slug: string;
  /** which TEAM entry this belongs to (name, role, bio, accent, badge no.) */
  memberId: string;
  /** a real photo; without one the card shows the person's initials */
  photo?: string;
  headline: L;
  about: L;
  location: L;
  /** year they joined sudo studio */
  since: string;
  /** open to new projects right now */
  available: boolean;
  /** three short words stacked on the ID card */
  pillars: [L, L, L];
  /** an ID or a full link per app — see src/data/socials.ts */
  links: Partial<Record<SocialKey, string>>;
  skills: { group: L; items: string[] }[];
  tools: string[];
  experience: { period: string; title: L; place: L; note: L }[];
  /** their own little terminal: the command it shows, and whatever lines
      they like under it (a label is optional; any number of lines) */
  terminal: { command: string; lines: { label?: L; value: L }[] };
  /** a line they live by, printed as their signature quote */
  quote: L;
};

/* ready-made labels people can pick from — or write their own */
const NOW = {
  learning: { fa: "دارم یاد می‌گیرم", en: "Learning" },
  reading: { fa: "دارم می‌خوانم", en: "Reading" },
  listening: { fa: "دارم گوش می‌دهم", en: "Listening to" },
  building: { fa: "دارم می‌سازم", en: "Building" },
};

const PORTFOLIOS: Portfolio[] = [
  {
    slug: "aref-pourhashemi",
    memberId: "aref",
    photo: "/images/team/photos/aref-pourhashemi.webp",
    headline: { fa: "سرویس‌هایی می‌سازم که زیر بار، آرام می‌مانند.", en: "I build services that stay calm under load." },
    about: {
      fa: "سرپرست تیم و توسعه‌دهنده بک‌اند. از طراحی دیتابیس تا API و استقرار، دوست دارم هر سیستم ساده، قابل‌پیش‌بینی و قابل نگهداری بماند؛ تا محصول بتواند بدون ترس رشد کند.",
      en: "Team lead and backend developer. From database design to APIs and deployment, I like every system simple, predictable and easy to maintain — so the product can grow without fear.",
    },
    location: { fa: "تهران، ایران", en: "Tehran, Iran" },
    since: "2021",
    available: true,
    pillars: [
      { fa: "طراحی", en: "Design" },
      { fa: "ساخت", en: "Build" },
      { fa: "مقیاس", en: "Scale" },
    ],
    links: { github: "https://github.com/", linkedin: "https://www.linkedin.com/" },
    skills: [
      { group: { fa: "بک‌اند", en: "Backend" }, items: ["Node.js", "NestJS", "Python", "Go"] },
      { group: { fa: "داده", en: "Data" }, items: ["PostgreSQL", "Redis", "Elasticsearch"] },
      { group: { fa: "زیرساخت", en: "Infra" }, items: ["Docker", "CI/CD", "Nginx", "Linux"] },
    ],
    tools: ["VS Code", "Postman", "Grafana", "GitHub"],
    experience: [
      { period: "۱۴۰۰ – اکنون", title: { fa: "سرپرست تیم و بک‌اند", en: "Team lead · Backend" }, place: { fa: "سودو استودیو", en: "sudo studio" }, note: { fa: "معماری سرویس‌ها و هدایت تیم در پروژه‌های مشتری.", en: "Service architecture and leading the team on client work." } },
      { period: "۱۳۹۸ – ۱۴۰۰", title: { fa: "توسعه‌دهنده بک‌اند", en: "Backend developer" }, place: { fa: "استارتاپ فین‌تک", en: "Fintech startup" }, note: { fa: "پرداخت، کیف پول و گزارش‌گیری لحظه‌ای.", en: "Payments, wallets and live reporting." } },
    ],
    terminal: {
      command: "cat now.md",
      lines: [
        { label: NOW.learning, value: { fa: "Rust برای سرویس‌های پرسرعت", en: "Rust for fast services" } },
        { label: NOW.reading, value: { fa: "Designing Data-Intensive Applications", en: "Designing Data-Intensive Applications" } },
        { label: NOW.building, value: { fa: "یک صف پیام سبک برای تیم", en: "a lightweight job queue for the team" } },
      ],
    },
    quote: { fa: "ساده بساز، دقیق اندازه بگیر.", en: "Build it simple, measure it honestly." },
  },
  {
    slug: "arefe-mousavi",
    memberId: "arefe",
    photo: "/images/team/photos/arefe-mousavi.webp",
    headline: { fa: "طرح‌ها را به رابط‌هایی تبدیل می‌کنم که جان دارند.", en: "I turn designs into interfaces that feel alive." },
    about: {
      fa: "مدیر پروژه، توسعه‌دهنده فرانت‌اند و طراح موشن. بین طراحی و کد پل می‌زنم و دوست دارم هر حرکت روی صفحه دلیلی داشته باشد؛ نه فقط زیبا، که روشن‌کننده.",
      en: "Project manager, frontend developer and motion designer. I bridge design and code, and I want every movement on screen to mean something — not just pretty, but clarifying.",
    },
    location: { fa: "تهران، ایران", en: "Tehran, Iran" },
    since: "2021",
    available: true,
    pillars: [
      { fa: "طراحی", en: "Design" },
      { fa: "کد", en: "Code" },
      { fa: "حرکت", en: "Motion" },
    ],
    links: { github: "https://github.com/", linkedin: "https://www.linkedin.com/", instagram: "https://www.instagram.com/" },
    skills: [
      { group: { fa: "فرانت‌اند", en: "Frontend" }, items: ["React", "Next.js", "TypeScript", "Tailwind"] },
      { group: { fa: "موشن", en: "Motion" }, items: ["GSAP", "Framer Motion", "Three.js", "Lottie"] },
      { group: { fa: "مدیریت", en: "Delivery" }, items: ["Scrum", "Roadmapping", "Client calls"] },
    ],
    tools: ["Figma", "After Effects", "Linear", "Notion"],
    experience: [
      { period: "۱۴۰۰ – اکنون", title: { fa: "مدیر پروژه و فرانت‌اند", en: "PM · Frontend · Motion" }, place: { fa: "سودو استودیو", en: "sudo studio" }, note: { fa: "از جلسه‌ی اول با مشتری تا انتشار و انیمیشن‌های نهایی.", en: "From the first client call to launch and the final motion pass." } },
      { period: "۱۳۹۸ – ۱۴۰۰", title: { fa: "توسعه‌دهنده فرانت‌اند", en: "Frontend developer" }, place: { fa: "آژانس دیجیتال", en: "Digital agency" }, note: { fa: "لندینگ‌ها و کمپین‌های تعاملی برای برندها.", en: "Interactive landing pages and campaigns for brands." } },
    ],
    terminal: {
      command: "cat now.md",
      lines: [
        { label: NOW.learning, value: { fa: "شیدرهای WebGL", en: "WebGL shaders" } },
        { label: NOW.listening, value: { fa: "پادکست‌های طراحی محصول", en: "product design podcasts" } },
        { label: NOW.building, value: { fa: "همین وب‌سایت!", en: "this very website!" } },
        /* a free line with no label — write anything */
        { value: { fa: "☕ قهوه‌ی سوم امروز در راه است.", en: "☕ third coffee of the day is on its way." } },
      ],
    },
    quote: { fa: "حرکت باید چیزی را توضیح دهد.", en: "Motion should explain something." },
  },
  {
    slug: "mehran-hatami",
    memberId: "mehran",
    photo: "/images/team/photos/mehran-hatami.webp",
    headline: { fa: "برندها را طوری می‌کشم که یادشان بماند.", en: "I draw brands people remember." },
    about: {
      fa: "طراح گرافیک. لوگو، رنگ، تایپوگرافی و تصویرسازی؛ هر چیزی که حس اول یک محصول را می‌سازد. به سیستم‌های بصری‌ای علاقه دارم که در هر اندازه‌ای درست کار کنند.",
      en: "Graphic designer. Logos, colour, type and illustration — everything that makes a product's first impression. I love visual systems that hold up at every size.",
    },
    location: { fa: "تهران، ایران", en: "Tehran, Iran" },
    since: "2022",
    available: false,
    pillars: [
      { fa: "ایده", en: "Idea" },
      { fa: "طرح", en: "Sketch" },
      { fa: "برند", en: "Brand" },
    ],
    links: { instagram: "https://www.instagram.com/", dribbble: "https://dribbble.com/" },
    skills: [
      { group: { fa: "برند", en: "Brand" }, items: ["Logo", "Identity", "Guidelines"] },
      { group: { fa: "تصویر", en: "Visuals" }, items: ["Illustration", "Icons", "Social"] },
      { group: { fa: "تایپ", en: "Type" }, items: ["Persian type", "Lettering", "Layout"] },
    ],
    tools: ["Illustrator", "Photoshop", "Figma", "Procreate"],
    experience: [
      { period: "۱۴۰۱ – اکنون", title: { fa: "طراح گرافیک", en: "Graphic designer" }, place: { fa: "سودو استودیو", en: "sudo studio" }, note: { fa: "هویت بصری مشتری‌ها و ظاهر کارهای تیم.", en: "Client identities and the look of everything we ship." } },
      { period: "۱۳۹۹ – ۱۴۰۱", title: { fa: "طراح فریلنسر", en: "Freelance designer" }, place: { fa: "مستقل", en: "Independent" }, note: { fa: "لوگو و پوستر برای کسب‌وکارهای کوچک.", en: "Logos and posters for small businesses." } },
    ],
    terminal: {
      command: "cat now.md",
      lines: [
        { label: NOW.learning, value: { fa: "طراحی حروف فارسی", en: "Persian type design" } },
        { label: NOW.reading, value: { fa: "Logo Modernism", en: "Logo Modernism" } },
        { label: NOW.building, value: { fa: "یک مجموعه آیکون پیکسلی", en: "a pixel icon set" } },
      ],
    },
    quote: { fa: "اول ایده، بعد ابزار.", en: "Idea first, tools second." },
  },
  {
    slug: "shirin-mohebi",
    memberId: "shirin",
    photo: "/images/team/photos/shirin-mohebi.webp",
    headline: { fa: "رابط‌هایی می‌سازم که برای همه کار کنند.", en: "I build interfaces that work for everyone." },
    about: {
      fa: "توسعه‌دهنده فرانت‌اند. روی جزئیات حساسم: دسترس‌پذیری، راست‌چین درست، کارایی روی گوشی‌های ضعیف. وقتی کاربر بدون فکر کردن کارش را انجام می‌دهد، کار من درست بوده.",
      en: "Frontend developer who sweats the details: accessibility, proper RTL, speed on modest phones. When people get things done without thinking, my work went right.",
    },
    location: { fa: "تهران، ایران", en: "Tehran, Iran" },
    since: "2022",
    available: true,
    pillars: [
      { fa: "دقت", en: "Detail" },
      { fa: "سرعت", en: "Speed" },
      { fa: "دسترسی", en: "Access" },
    ],
    links: { github: "https://github.com/", linkedin: "https://www.linkedin.com/" },
    skills: [
      { group: { fa: "فرانت‌اند", en: "Frontend" }, items: ["React", "Vue", "TypeScript"] },
      { group: { fa: "استایل", en: "Styling" }, items: ["CSS", "Tailwind", "RTL"] },
      { group: { fa: "کیفیت", en: "Quality" }, items: ["a11y", "Testing", "Performance"] },
    ],
    tools: ["VS Code", "Storybook", "Chrome DevTools", "Figma"],
    experience: [
      { period: "۱۴۰۱ – اکنون", title: { fa: "توسعه‌دهنده فرانت‌اند", en: "Frontend developer" }, place: { fa: "سودو استودیو", en: "sudo studio" }, note: { fa: "رابط‌های پنل و وب‌اپ‌های مشتری.", en: "Dashboards and client web apps." } },
      { period: "۱۴۰۰ – ۱۴۰۱", title: { fa: "کارآموز فرانت‌اند", en: "Frontend intern" }, place: { fa: "شرکت نرم‌افزاری", en: "Software company" }, note: { fa: "اولین کامپوننت‌ها و اولین باگ‌ها!", en: "First components, first bugs!" } },
    ],
    terminal: {
      command: "cat now.md",
      lines: [
        { label: NOW.learning, value: { fa: "تست‌های End-to-End", en: "end-to-end testing" } },
        { label: NOW.reading, value: { fa: "Inclusive Components", en: "Inclusive Components" } },
        { label: NOW.listening, value: { fa: "لوفای حین کد زدن", en: "lo-fi while coding" } },
      ],
    },
    quote: { fa: "اگر برای همه کار نکند، کار نمی‌کند.", en: "If it doesn't work for everyone, it doesn't work." },
  },
  {
    slug: "mahdie-saffar",
    memberId: "mahdie",
    photo: "/images/team/photos/mahdie-saffar.webp",
    headline: { fa: "داده‌ها را مرتب و سرویس‌ها را سریع نگه می‌دارم.", en: "I keep the data tidy and the services fast." },
    about: {
      fa: "توسعه‌دهنده بک‌اند. اتصال به سرویس‌های بیرونی، صف‌ها و فرایندهای داده را می‌سازم و مراقبم هیچ چیز بی‌صدا خراب نشود. لاگ خوب، بهترین دوست من است.",
      en: "Backend developer. I build integrations, queues and data pipelines, and make sure nothing fails silently. Good logs are my best friend.",
    },
    location: { fa: "تهران، ایران", en: "Tehran, Iran" },
    since: "2022",
    available: true,
    pillars: [
      { fa: "داده", en: "Data" },
      { fa: "اتصال", en: "Connect" },
      { fa: "پایداری", en: "Uptime" },
    ],
    links: { github: "https://github.com/", linkedin: "https://www.linkedin.com/" },
    skills: [
      { group: { fa: "بک‌اند", en: "Backend" }, items: ["Python", "Django", "FastAPI"] },
      { group: { fa: "داده", en: "Data" }, items: ["PostgreSQL", "ETL", "RabbitMQ"] },
      { group: { fa: "کیفیت", en: "Quality" }, items: ["Pytest", "Monitoring", "Logging"] },
    ],
    tools: ["PyCharm", "DBeaver", "Sentry", "Docker"],
    experience: [
      { period: "۱۴۰۱ – اکنون", title: { fa: "توسعه‌دهنده بک‌اند", en: "Backend developer" }, place: { fa: "سودو استودیو", en: "sudo studio" }, note: { fa: "سرویس‌های رزرو، پرداخت و اعلان.", en: "Booking, payment and notification services." } },
      { period: "۱۳۹۹ – ۱۴۰۱", title: { fa: "تحلیل‌گر داده", en: "Data analyst" }, place: { fa: "فروشگاه آنلاین", en: "Online store" }, note: { fa: "گزارش‌ها و داشبوردهای فروش.", en: "Sales reports and dashboards." } },
    ],
    terminal: {
      command: "cat now.md",
      lines: [
        { label: NOW.learning, value: { fa: "Kafka و استریم داده", en: "Kafka & data streams" } },
        { label: NOW.reading, value: { fa: "Clean Architecture", en: "Clean Architecture" } },
        { label: NOW.building, value: { fa: "داشبورد سلامت سرویس‌ها", en: "a service health dashboard" } },
      ],
    },
    quote: { fa: "چیزی که اندازه نگیری، درست نمی‌شود.", en: "What you don't measure, you can't fix." },
  },
  {
    slug: "reyhane-firouzi",
    memberId: "reyhane",
    headline: { fa: "مسیر کاربر را ساده می‌کنم تا تصمیم آسان شود.", en: "I simplify the path so decisions feel easy." },
    about: {
      fa: "طراح UI/UX. با کاربر حرف می‌زنم، مسیرها را می‌کشم و نمونه‌ی اولیه می‌سازم؛ تا قبل از اینکه کدی نوشته شود، مطمئن باشیم داریم چیز درستی می‌سازیم.",
      en: "UI/UX designer. I talk to users, map the flows and prototype — so before any code is written, we know we're building the right thing.",
    },
    location: { fa: "تهران، ایران", en: "Tehran, Iran" },
    since: "2023",
    available: true,
    pillars: [
      { fa: "پژوهش", en: "Research" },
      { fa: "مسیر", en: "Flow" },
      { fa: "رابط", en: "UI" },
    ],
    links: { linkedin: "https://www.linkedin.com/", dribbble: "https://dribbble.com/" },
    skills: [
      { group: { fa: "پژوهش", en: "Research" }, items: ["Interviews", "Usability tests", "Personas"] },
      { group: { fa: "طراحی", en: "Design" }, items: ["Wireframes", "UI", "Design systems"] },
      { group: { fa: "نمونه‌سازی", en: "Prototyping" }, items: ["Figma", "Protopie"] },
    ],
    tools: ["Figma", "FigJam", "Maze", "Notion"],
    experience: [
      { period: "۱۴۰۲ – اکنون", title: { fa: "طراح UI/UX", en: "UI/UX designer" }, place: { fa: "سودو استودیو", en: "sudo studio" }, note: { fa: "مسیرها و رابط محصولات مشتری.", en: "Flows and interfaces for client products." } },
      { period: "۱۴۰۰ – ۱۴۰۲", title: { fa: "طراح محصول", en: "Product designer" }, place: { fa: "استارتاپ سلامت", en: "Health startup" }, note: { fa: "اپ نوبت‌دهی و پرونده‌ی بیمار.", en: "Appointment app and patient records." } },
    ],
    terminal: {
      command: "cat now.md",
      lines: [
        { label: NOW.learning, value: { fa: "طراحی برای صدا", en: "voice interface design" } },
        { label: NOW.reading, value: { fa: "The Design of Everyday Things", en: "The Design of Everyday Things" } },
        { label: NOW.building, value: { fa: "کیت مصاحبه با کاربر", en: "a user-interview kit" } },
      ],
    },
    quote: { fa: "کاربر همیشه یک قدم جلوتر است.", en: "Users are always one step ahead." },
  },
];

export const portfolioSlugs = () => PORTFOLIOS.map((p) => p.slug);

export function getPortfolio(slug: string): (Portfolio & { member: TeamMember }) | null {
  const p = PORTFOLIOS.find((x) => x.slug === slug);
  const member = p && TEAM.find((m) => m.id === p.memberId);
  return p && member ? { ...p, member } : null;
}

/** /team/<slug> for a TEAM member id, if they have a portfolio */
export const portfolioHref = (memberId: string) => {
  const p = PORTFOLIOS.find((x) => x.memberId === memberId);
  return p ? `/team/${p.slug}` : null;
};
