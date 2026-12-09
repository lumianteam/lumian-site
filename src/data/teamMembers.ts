/* The sudo studio team — one source for the home lanyards and the team page.
   Avatars are our own peep characters (hero style), picked to resemble each
   person and recoloured in the brand's teal. Bios come from the site copy. */
export type TeamMember = {
  id: string;
  name: { fa: string; en: string };
  role: { fa: string; en: string };
  bio: { fa: string; en: string };
  avatar?: string; // no photo yet → initials
  initials: string;
  accent: string;
  number: string; // printed on badges
};

export const TEAM: TeamMember[] = [
  {
    id: "aref",
    name: { fa: "عارف پورهاشمی", en: "Aref Pourhashemi" },
    role: { fa: "سرپرست تیم · توسعه‌دهنده بک‌اند", en: "Team Leader · Backend developer" },
    bio: {
      fa: "توسعه‌دهنده بک‌اند؛ روی API‌های محکم، داده و سرویس‌هایی کار می‌کند که موتور هر محصول‌اند.",
      en: "Backend developer focused on robust APIs, data, and the services that power every product.",
    },
    avatar: "/images/team/peeps/aref-pourhashemi.webp",
    initials: "AP",
    accent: "#139ba9",
    number: "417",
  },
  {
    id: "arefe",
    name: { fa: "عارفه موسوی", en: "Arefe Mousavi" },
    role: { fa: "مدیر پروژه · فرانت‌اند · موشن", en: "Project Manager · Frontend · Motion" },
    bio: {
      fa: "وب‌سایت‌ها و انیمیشن‌هایشان را می‌سازد؛ طرح‌ها را به رابط‌های سریع و آماده انتشار تبدیل می‌کند.",
      en: "Builds the websites and the motion — turning designs into fast, animated, production-ready interfaces.",
    },
    avatar: "/images/team/peeps/arefe-mousavi.webp",
    initials: "AM",
    accent: "#141a19",
    number: "020",
  },
  {
    id: "mehran",
    name: { fa: "مهران حاتمی", en: "Mehran Hatami" },
    role: { fa: "طراحی گرافیک", en: "Graphic design" },
    bio: {
      fa: "طراح گرافیک؛ به برند، تصویرها و حال‌وهوای کلی کارها شکل می‌دهد.",
      en: "Graphic designer shaping the brand, the visuals, and the look of everything we ship.",
    },
    avatar: "/images/team/peeps/mehran-hatami.webp",
    initials: "MH",
    accent: "#2eb4c2",
    number: "862",
  },
  {
    id: "shirin",
    name: { fa: "شیرین محبی", en: "Shirin Mohebi" },
    role: { fa: "توسعه‌دهنده فرانت‌اند", en: "Frontend developer" },
    bio: {
      fa: "توسعه‌دهنده فرانت‌اند؛ رابط‌های تمیز، روان و واکنش‌گرا می‌سازد.",
      en: "Frontend developer crafting clean, responsive, and accessible interfaces.",
    },
    avatar: "/images/team/peeps/shirin-mohebi.webp",
    initials: "SM",
    accent: "#116e77",
    number: "918",
  },
  {
    id: "mahdie",
    name: { fa: "مهدیه صفار", en: "Mahdie Saffar" },
    role: { fa: "توسعه‌دهنده بک‌اند", en: "Backend developer" },
    bio: {
      fa: "توسعه‌دهنده بک‌اند؛ داده‌ها، اتصال‌ها و فرایندها را سریع و قابل‌اعتماد نگه می‌دارد.",
      en: "Backend developer who keeps the data, integrations, and pipelines reliable and fast.",
    },
    avatar: "/images/team/peeps/mahdie-saffar.webp",
    initials: "MS",
    accent: "#1e4d52",
    number: "765",
  },
  {
    id: "reyhane",
    name: { fa: "ریحانه فیروزی", en: "Reyhane Firouzi" },
    role: { fa: "طراحی UI/UX", en: "UI/UX design" },
    bio: {
      fa: "طراح UI/UX؛ مسیر کاربر و جزئیات را طوری می‌چیند که کار با هر صفحه ساده و بدیهی باشد.",
      en: "UI/UX designer mapping the flows and details so every screen feels obvious to use.",
    },
    avatar: "/images/team/peeps/reyhane-firouzi.webp",
    initials: "RF",
    accent: "#41cddd",
    number: "773",
  },
];
