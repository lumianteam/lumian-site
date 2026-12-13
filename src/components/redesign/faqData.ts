/* Home page FAQ — shown in <Faq /> and repeated as FAQPage structured data
   in app/page.tsx (Google only accepts FAQ markup for questions that are
   visible on the page, so the two must stay the same list). No "use client":
   the server page reads it too. */
export type QA = { q: string; a: string };

export const HOME_FAQ: Record<"fa" | "en", QA[]> = {
  fa: [
    {
      q: "سودو استودیو چه خدماتی ارائه می‌دهد؟",
      a: "طراحی سایت شرکتی و فروشگاه اینترنتی، طراحی رابط و تجربه‌ی کاربری (UI/UX)، برنامه‌نویسی فرانت‌اند و بک‌اند، طراحی پنل مدیریت و داشبورد، ساخت ربات و ابزارهای اتوماسیون، و طراحی برند و گرافیک؛ همه در یک تیم.",
    },
    {
      q: "هزینه‌ی طراحی سایت چقدر است؟",
      a: "هزینه به اندازه و امکانات پروژه بستگی دارد؛ یک سایت معرفی ساده با یک فروشگاه اینترنتی یا پنل اختصاصی تفاوت زیادی دارد. پس از گفت‌وگو درباره‌ی نیازتان، پیش از شروع کار برآوردی شفاف از هزینه و زمان ارائه می‌کنیم.",
    },
    {
      q: "طراحی و ساخت سایت چقدر زمان می‌برد؟",
      a: "زمان تحویل به دامنه‌ی پروژه بستگی دارد. کار را به مراحل مشخص (طراحی، توسعه، تست و انتشار) تقسیم می‌کنیم و زمان‌بندی هر مرحله را از ابتدا با شما هماهنگ می‌کنیم تا همیشه بدانید پروژه کجاست.",
    },
    {
      q: "آیا سایت‌ها برای موبایل و سئو بهینه هستند؟",
      a: "بله. همه‌ی سایت‌ها واکنش‌گرا و موبایل‌محور ساخته می‌شوند، سرعت بارگذاری بالایی دارند و ساختار فنی سئو (عنوان‌ها، متادیتا، نقشه‌ی سایت و داده‌های ساختاریافته) از روز اول در آن‌ها پیاده می‌شود.",
    },
    {
      q: "بعد از تحویل پروژه، پشتیبانی هم دارید؟",
      a: "بله. هاست و دامنه، ایمیل سازمانی، رفع اشکال و پشتیبانی روزمره را همان تیمی انجام می‌دهد که پروژه را ساخته است؛ بدون واسطه.",
    },
    {
      q: "چطور پروژه‌ام را شروع کنم؟",
      a: "از صفحه‌ی تماس با ما چند خط درباره‌ی پروژه‌تان بنویسید یا از طریق تلفن و تلگرام با ما در ارتباط باشید. نیازتان را بررسی می‌کنیم و برای قدم بعدی با شما هماهنگ می‌شویم.",
    },
  ],
  en: [
    {
      q: "What does sudo studio do?",
      a: "Company websites and online stores, UI/UX design, front-end and back-end development, admin panels and dashboards, bots and automation tools, and brand & graphic design — all in one team.",
    },
    {
      q: "How much does a website cost?",
      a: "It depends on the size and features of the project — a simple company site and a custom store or panel are very different jobs. After we talk through what you need, you get a clear estimate of cost and time before any work starts.",
    },
    {
      q: "How long does it take to build a website?",
      a: "It depends on the scope. We split the work into clear stages (design, development, testing, launch) and agree the timeline for each one up front, so you always know where the project is.",
    },
    {
      q: "Are the sites mobile-friendly and SEO-ready?",
      a: "Yes. Every site is responsive and mobile-first, loads fast, and ships with a solid technical SEO setup — titles, metadata, a sitemap and structured data — from day one.",
    },
    {
      q: "Do you offer support after launch?",
      a: "Yes. Hosting, domains, business email, fixes and day-to-day support are handled by the same people who built the project — no middlemen.",
    },
    {
      q: "How do I start a project?",
      a: "Write a few lines about your project on the contact page, or reach us by phone or Telegram. We'll look at what you need and get back to you with the next step.",
    },
  ],
};
