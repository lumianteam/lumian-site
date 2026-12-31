/* The full copy of every service page. Read on the server only
   (app/services/[slug]/page.tsx hands one page's copy to the component).

   Writing rules, so the pages stay useful and honest:
   - no prices, customer counts or guarantees that aren't true;
   - the FAQ is also the page's FAQPage schema, so it must stay visible;
   - link to a sister page inside a sentence with [[slug|words]].
   Changed something? Update SERVICES_UPDATED: it's the date Google reads. */
export const SERVICES_UPDATED = "2026-12-31";

export type Block = {
  h: string;
  p?: string[];
  /** a real sequence: rendered as numbered steps */
  steps?: [title: string, text: string][];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
  /** a closing paragraph after the list or table */
  end?: string;
};

export type ServiceCopy = {
  h1: string;
  lead: string;
  /** what the command prints on the terminal */
  out: string[];
  gets: { h: string; items: [title: string, text: string][] };
  blocks: Block[];
  faq: { q: string; a: string }[];
};

export type ServiceContent = { title: string; description: string; fa: ServiceCopy; en: ServiceCopy };

export const SERVICE_CONTENT: Record<string, ServiceContent> = {
  /* ------------------------------------------------------------------ */
  "web-design": {
    title: "طراحی سایت و ساخت وبسایت اختصاصی",
    description: "طراحی سایت حرفه‌ای با کد اختصاصی: ساخت وبسایت سریع، واکنش‌گرا و آماده‌ی سئو با پنل مدیریت فارسی. مراحل کار، فرق با قالب آماده و سؤال‌های رایج.",
    fa: {
      h1: "طراحی سایت و ساخت وبسایت اختصاصی",
      lead: "وبسایت شما را از صفر طراحی و برنامه‌نویسی می‌کنیم. صفحه‌ها برای کار و مشتری شما کشیده می‌شوند، روی موبایل روان باز می‌شوند و گوگل راحت می‌خواندشان.",
      out: ["طرح اختصاصی صفحه‌ها", "نسخه‌ی موبایل، تبلت و دسکتاپ", "پنل مدیریت فارسی", "سئوی فنی", "انتشار روی دامنه‌ی شما"],
      gets: {
        h: "در طراحی سایت چه تحویل می‌گیرید؟",
        items: [
          ["طرح اختصاصی", "رنگ، چیدمان و متن هر صفحه بر اساس برند و مشتری شما طراحی می‌شود و پیش از کدنویسی تأییدش می‌کنید."],
          ["نسخه‌ی موبایل درست", "چیدمان گوشی جداگانه طراحی می‌شود، چون بخش بزرگی از بازدیدکننده‌ها با موبایل می‌آیند."],
          ["پنل مدیریت فارسی", "متن، تصویر و صفحه‌ها را خودتان عوض می‌کنید و برای هر تغییر کوچک منتظر کسی نمی‌مانید."],
          ["سئوی فنی", "عنوان و توضیح هر صفحه، نقشه‌ی سایت، داده‌ی ساختاریافته و آدرس‌های خوانا از ابتدا در سایت هست."],
          ["سرعت", "تصویرهای سبک، کد کم‌حجم و رندر سمت سرور کمک می‌کند صفحه زود باز شود."],
          ["راه‌اندازی کامل", "دامنه، هاست، گواهی SSL و ایمیل سازمانی را تنظیم می‌کنیم و سایت را آماده‌ی کار تحویل می‌دهیم."],
        ],
      },
      blocks: [
        {
          h: "مراحل طراحی سایت",
          p: ["ساخت سایت را به چند مرحله‌ی کوتاه تقسیم می‌کنیم. آخر هر مرحله چیزی برای دیدن دارید و مرحله‌ی بعد با تأیید شما شروع می‌شود."],
          steps: [
            ["گفت‌وگو و شناخت نیاز", "می‌پرسیم مشتری شما کیست، از سایت چه می‌خواهید و الان چه چیزی کار نمی‌کند."],
            ["نقشه‌ی صفحه‌ها", "فهرست صفحه‌ها، متن‌های لازم و مسیر کاربر از ورود تا تماس یا خرید مشخص می‌شود."],
            ["طراحی رابط کاربری", "ظاهر صفحه‌های اصلی را در موبایل و دسکتاپ می‌بینید و نظر می‌دهید."],
            ["برنامه‌نویسی", "طرح تأییدشده به سایت واقعی تبدیل می‌شود؛ با پنل مدیریت و فرم‌هایی که لازم دارید."],
            ["تست و انتشار", "سایت روی گوشی‌ها و مرورگرهای مختلف بررسی و بعد روی دامنه‌ی شما منتشر می‌شود."],
          ],
        },
        {
          h: "سایت اختصاصی یا قالب آماده؟",
          p: ["هر دو انتخاب درستی هستند، به شرطی که با نیازتان جور باشند. تفاوت اصلی این‌جاست:"],
          table: {
            head: ["موضوع", "قالب آماده یا سایت‌ساز", "طراحی سایت اختصاصی"],
            rows: [
              ["هزینه‌ی شروع", "کمتر", "بیشتر"],
              ["زمان راه‌اندازی", "کوتاه‌تر", "بلندتر"],
              ["ظاهر", "شبیه سایت‌های دیگر با همان قالب", "مخصوص برند شما"],
              ["امکانات خاص", "وابسته به افزونه‌های موجود", "مطابق نیاز ساخته می‌شود"],
              ["سرعت و امنیت", "وابسته به قالب و افزونه‌ها", "در کنترل تیمی که سایت را ساخته"],
            ],
          },
          end: "اگر فقط یک صفحه‌ی معرفی ساده می‌خواهید و بودجه محدود است، قالب آماده کارتان را راه می‌اندازد و همین را به شما می‌گوییم. طراحی اختصاصی وقتی می‌ارزد که سایت بخشی از فروش یا روند کار شما باشد.",
        },
        {
          h: "چه نوع سایت‌هایی می‌سازیم؟",
          p: [
            "[[corporate-website|سایت شرکتی و سازمانی]]، [[online-store|فروشگاه اینترنتی]]، سایت آموزشی با فروش دوره، سامانه‌ی نوبت‌دهی و رزرو، [[web-app|پلتفرم و وب‌اپلیکیشن]]، صفحه‌ی فرود برای تبلیغات و سایت شخصی.",
            "برای هر کدام از صفحه‌ی خالی شروع می‌کنیم، ولی از تجربه‌ی پروژه‌های قبلی استفاده می‌کنیم؛ مثلاً مسیر رزرو وکیل در وکیل‌وکیل یا فروش دوره در آکادمی تاگ.",
          ],
        },
        {
          h: "بازطراحی سایت قدیمی",
          p: [
            "اگر سایتتان کند است، روی گوشی به‌هم می‌ریزد یا دیگر شبیه کسب‌وکارتان نیست، لازم نیست محتوایش را دور بریزید. مطالب را منتقل می‌کنیم و آدرس‌های قبلی را به صفحه‌های تازه هدایت می‌کنیم تا رتبه‌ای که در گوگل دارید تا حد ممکن حفظ شود.",
          ],
        },
      ],
      faq: [
        { q: "طراحی سایت چقدر زمان می‌برد؟", a: "به تعداد صفحه‌ها و امکانات بستگی دارد. بعد از گفت‌وگوی اول، زمان هر مرحله را می‌نویسیم و پیش از شروع با شما هماهنگ می‌کنیم." },
        { q: "هزینه‌ی ساخت وبسایت چقدر است؟", a: "به اندازه و امکانات سایت بستگی دارد. در صفحه‌ی «هزینه‌ی طراحی سایت» عامل‌های اصلی را توضیح داده‌ایم؛ برای عدد دقیق چند خط درباره‌ی پروژه بنویسید تا برآورد بدهیم." },
        { q: "خودم می‌توانم محتوای سایت را عوض کنم؟", a: "بله. سایت با پنل مدیریت فارسی تحویل می‌شود و کار با آن را نشانتان می‌دهیم. برای تغییر متن و تصویر به برنامه‌نویس نیاز ندارید." },
        { q: "دامنه و هاست را باید خودم تهیه کنم؟", a: "اگر دارید، از همان استفاده می‌کنیم. اگر ندارید در انتخاب و راه‌اندازی کمک می‌کنیم. پیشنهاد ما این است که دامنه همیشه به نام خود شما ثبت شود." },
        { q: "سایت من وردپرسی است؛ می‌شود از نو طراحی‌اش کرد؟", a: "بله. نوشته‌ها و تصویرهای سایت فعلی را به سایت تازه منتقل می‌کنیم و آدرس‌های قدیمی را به صفحه‌های جدید هدایت می‌کنیم." },
      ],
    },
    en: {
      h1: "Custom website design",
      lead: "We design and build your website from scratch: pages drawn for your business and your customers, smooth on phones and easy for Google to read.",
      out: ["custom page design", "phone, tablet and desktop", "content panel", "technical SEO", "live on your domain"],
      gets: {
        h: "What you get",
        items: [
          ["A design of your own", "Colour, layout and wording follow your brand. You approve the design before any code is written."],
          ["A real phone version", "The phone layout is designed separately, since that's where many of your visitors are."],
          ["A content panel", "Change text, images and pages yourself, without waiting for a developer."],
          ["Technical SEO", "Titles, descriptions, a sitemap, structured data and readable addresses are there from the start."],
          ["Speed", "Light images, little code and server rendering help pages open quickly."],
          ["A complete launch", "We set up the domain, hosting, SSL and business email."],
        ],
      },
      blocks: [
        {
          h: "How we work",
          steps: [
            ["Talk", "Who your customers are, what the site should do and what isn't working today."],
            ["Map", "The list of pages, the copy they need and the path from landing to contact."],
            ["Design", "You see the main pages on phone and desktop and tell us what to change."],
            ["Build", "The approved design becomes a working site with its panel and forms."],
            ["Test and launch", "We check it across devices and browsers, then publish it on your domain."],
          ],
        },
        {
          h: "Custom site or ready-made theme?",
          p: ["If you only need a simple page and the budget is tight, a theme will do and we'll tell you so. A custom site pays off when the website is part of how you sell or work."],
        },
      ],
      faq: [
        { q: "How long does a website take?", a: "It depends on the number of pages and features. After the first conversation we write down the time for each stage and agree it with you before starting." },
        { q: "Can I edit the site myself?", a: "Yes. It comes with a content panel, and we show you how to use it." },
        { q: "Can you rebuild my old site?", a: "Yes. We move the content over and redirect the old addresses to the new pages, so you keep as much of your search ranking as possible." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "corporate-website": {
    title: "طراحی سایت شرکتی و سازمانی",
    description: "طراحی سایت شرکتی که خدمات شما را روشن معرفی می‌کند، اعتماد می‌سازد و درخواست همکاری می‌گیرد؛ دوزبانه، سریع، آماده‌ی سئو و با پنل مدیریت فارسی.",
    fa: {
      h1: "طراحی سایت شرکتی و سازمانی",
      lead: "کسی که نام شرکت شما را شنیده، اول سایتتان را باز می‌کند. سایتی می‌سازیم که در چند ثانیه بگوید چه می‌کنید، برای چه کسی و چطور می‌شود با شما کار کرد.",
      out: ["صفحه‌ی خدمات و محصولات", "معرفی تیم و پروژه‌ها", "فرم درخواست همکاری", "نسخه‌ی فارسی و انگلیسی", "ایمیل سازمانی"],
      gets: {
        h: "سایت شرکتی چه بخش‌هایی دارد؟",
        items: [
          ["صفحه‌ی اصلی روشن", "بازدیدکننده بدون اسکرول طولانی می‌فهمد کار شما چیست و قدم بعدی چیست."],
          ["یک صفحه برای هر خدمت", "هر خدمت صفحه‌ی خودش را دارد؛ هم خواندنش راحت‌تر است و هم در گوگل برای همان موضوع پیدا می‌شود."],
          ["نمونه پروژه‌ها", "کارهایی که کرده‌اید با عکس و توضیح، چون مشتری سازمانی پیش از تماس سابقه را می‌بیند."],
          ["فرم درخواست", "پیام‌ها در پنل ذخیره می‌شوند و وضعیت پیگیری هر کدام مشخص است."],
          ["نسخه‌ی چندزبانه", "فارسی راست‌چین و انگلیسی چپ‌چین، هر کدام با چیدمان درست خودش."],
          ["اخبار و مقاله", "بخشی که خودتان به‌روزش می‌کنید و به دیده‌شدن سایت کمک می‌کند."],
        ],
      },
      blocks: [
        {
          h: "سایت شرکتی خوب چه می‌کند؟",
          p: [
            "سایت شرکتی معمولاً مستقیم نمی‌فروشد. کارش این است که تردید مشتری را کم کند: این شرکت واقعی است، این کار را بلد است و جواب می‌دهد.",
            "برای همین متن‌ها را از زبان مشتری می‌نویسیم و به‌جای شعار، مشخصات، مراحل همکاری، گواهی‌ها و راه تماس را جلو می‌آوریم.",
          ],
        },
        {
          h: "پیش از شروع چه چیزی آماده کنید؟",
          p: ["هیچ‌کدام اجباری نیست، ولی اگر این‌ها آماده باشد کار سریع‌تر پیش می‌رود:"],
          list: ["لوگو و رنگ سازمانی (اگر ندارید در طراحی کمک می‌کنیم)", "فهرست خدمات یا محصولات با یک توضیح کوتاه", "چند عکس واقعی از محیط کار، تیم یا پروژه‌ها", "دو یا سه سایت که از ظاهرشان خوشتان می‌آید"],
        },
        {
          h: "بعد از انتشار",
          p: ["سایت شرکتی با انتشار تمام نمی‌شود. [[seo|سئو و سرعت سایت]] کمک می‌کند پیدا شوید و [[website-support|پشتیبانی]] نمی‌گذارد سایت با گذشت زمان کهنه یا ناامن شود. هر دو را همان تیمی انجام می‌دهد که سایت را ساخته است."],
        },
      ],
      faq: [
        { q: "سایت شرکتی چند صفحه لازم دارد؟", a: "برای بیشتر شرکت‌ها صفحه‌ی اصلی، درباره‌ی ما، تماس و یک صفحه برای هر خدمت کافی است. بهتر است با صفحه‌های لازم شروع کنید و بعد با پنل مدیریت اضافه کنید." },
        { q: "می‌شود سایت دوزبانه باشد؟", a: "بله. نسخه‌ی فارسی راست‌چین و نسخه‌ی انگلیسی چپ‌چین طراحی می‌شود و هر متن را در پنل به دو زبان وارد می‌کنید." },
        { q: "متن سایت را شما می‌نویسید؟", a: "ساختار و پیش‌نویس متن صفحه‌های اصلی را با هم آماده می‌کنیم. جزئیات تخصصی را خود شما بهتر می‌دانید و ما ویرایش و چیدمانش را انجام می‌دهیم." },
        { q: "ایمیل سازمانی هم راه‌اندازی می‌کنید؟", a: "بله. ایمیل با دامنه‌ی خودتان (مثل info@company.ir) را تنظیم می‌کنیم تا نامه‌ها درست ارسال و دریافت شوند." },
      ],
    },
    en: {
      h1: "Company websites",
      lead: "People look you up before they call. We build a site that says, in a few seconds, what you do, who it's for and how to work with you.",
      out: ["services and products", "team and projects", "enquiry form", "Persian and English", "business email"],
      gets: {
        h: "What a company site includes",
        items: [
          ["A clear home page", "Visitors understand what you do and what to do next without a long scroll."],
          ["A page per service", "Easier to read, and each one can be found in search for its own subject."],
          ["Case studies", "Past work with photos and context, because business customers check your record first."],
          ["Enquiry form", "Messages are kept in the panel with a follow-up status."],
          ["More than one language", "Right-to-left Persian and left-to-right English, each with a proper layout."],
          ["News and articles", "A section you keep up to date yourself."],
        ],
      },
      blocks: [
        {
          h: "What to prepare",
          p: ["None of it is required, but it speeds things up:"],
          list: ["your logo and colours, if you have them", "a list of services with a short note on each", "a few real photos of your team or work", "two or three sites you like the look of"],
        },
      ],
      faq: [
        { q: "How many pages do we need?", a: "For most companies: home, about, contact and one page per service. Start with those and add more from the panel later." },
        { q: "Do you write the copy?", a: "We prepare the structure and a first draft of the main pages with you. You know the technical details best; we edit and lay them out." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "online-store": {
    title: "طراحی فروشگاه اینترنتی و سایت فروشگاهی",
    description: "طراحی فروشگاه اینترنتی با سبد خرید، درگاه پرداخت، مدیریت موجودی و پنل سفارش. ساخت سایت فروشگاهی موبایل‌محور که خرید در آن ساده است.",
    fa: {
      h1: "طراحی فروشگاه اینترنتی و سایت فروشگاهی",
      lead: "فروشگاهی می‌سازیم که مشتری در آن راحت بگردد، زود پرداخت کند و شما همه‌ی سفارش‌ها، موجودی و مشتری‌ها را در یک پنل ببینید.",
      out: ["کاتالوگ و جست‌وجوی محصول", "سبد خرید و کد تخفیف", "درگاه پرداخت", "پنل سفارش و موجودی", "پیامک وضعیت سفارش"],
      gets: {
        h: "امکانات سایت فروشگاهی",
        items: [
          ["صفحه‌ی محصول کامل", "عکس، قیمت، موجودی، رنگ و سایز، و پاسخ سؤال‌هایی که جلوی خرید را می‌گیرند."],
          ["جست‌وجو و فیلتر", "مشتری با چند ضربه از میان محصولات زیاد به چیزی که می‌خواهد می‌رسد."],
          ["پرداخت کوتاه", "از سبد خرید تا درگاه کمترین قدم ممکن؛ هر فیلد اضافه یک دلیل برای رها کردن خرید است."],
          ["درگاه پرداخت", "اتصال به درگاه بانکی یا واسط پرداخت، با ثبت خودکار نتیجه‌ی هر تراکنش."],
          ["پنل سفارش", "سفارش‌های تازه، در حال ارسال و مرجوعی را جدا می‌بینید و وضعیت را با یک کلیک عوض می‌کنید."],
          ["گزارش فروش", "پرفروش‌ها، کالاهای رو به اتمام و فروش هر روز و هر ماه."],
        ],
      },
      blocks: [
        {
          h: "از کجا شروع کنیم؟",
          p: ["لازم نیست روز اول همه‌ی امکانات فروشگاه‌های بزرگ را داشته باشید. معمولاً این ترتیب جواب می‌دهد:"],
          steps: [
            ["نسخه‌ی اول", "محصولات، سبد خرید، پرداخت و پنل سفارش؛ همین برای شروع فروش کافی است."],
            ["بعد از اولین سفارش‌ها", "کد تخفیف، پیامک، نظر مشتری‌ها و پیشنهاد محصول مشابه بر اساس رفتار واقعی خریدارها اضافه می‌شود."],
            ["وقتی فروش بالا رفت", "اتصال به حسابداری، انبار و شرکت حمل، و اگر لازم بود [[telegram-bot|ربات تلگرام]] برای ثبت سفارش."],
          ],
        },
        {
          h: "درگاه پرداخت و اینماد",
          p: [
            "برای گرفتن درگاه پرداخت معمولاً باید نماد اعتماد الکترونیکی (اینماد) داشته باشید. درخواستش به نام خود شماست، ولی صفحه‌هایی را که اینماد لازم دارد (قوانین، تماس، رویه‌ی بازگشت کالا) در سایت آماده می‌کنیم و نماد را بعد از صدور نصب می‌کنیم.",
            "تا آماده‌شدن درگاه، فروشگاه می‌تواند سفارش را ثبت کند و پرداخت به روش دیگری انجام شود.",
          ],
        },
        {
          h: "فروش کالای دیجیتال و دوره‌ی آموزشی",
          p: ["اگر دوره، فایل یا لایسنس می‌فروشید، تحویل می‌تواند خودکار باشد. در آکادمی تاگ، بعد از پرداخت، لایسنس دوره در SpotPlayer ساخته می‌شود و به دست خریدار می‌رسد؛ بدون دخالت دست."],
        },
        {
          h: "فروشگاه اختصاصی یا ووکامرس؟",
          p: ["برای فروشگاه کوچک با نیازهای معمولی، ووکامرس و فروشگاه‌سازها سریع‌تر و ارزان‌تر راه می‌افتند. فروشگاه اختصاصی وقتی به کار می‌آید که قیمت‌گذاری، انبار یا مسیر سفارش شما خاص است، تعداد محصول زیاد است یا سرعت سایت برایتان تعیین‌کننده شده."],
        },
      ],
      faq: [
        { q: "برای فروشگاه اینترنتی اینماد لازم است؟", a: "برای گرفتن درگاه پرداخت معمولاً بله. صفحه‌ها و اطلاعات لازم را در سایت آماده می‌کنیم؛ ثبت درخواست به نام خود شما انجام می‌شود." },
        { q: "محصولات را خودم وارد می‌کنم؟", a: "بله، از پنل مدیریت. اگر فهرست محصولات را در اکسل یا سایت قبلی دارید، ورود گروهی‌اش را هم می‌توانیم انجام دهیم." },
        { q: "می‌شود فروشگاه را به انبار یا حسابداری وصل کرد؟", a: "اگر نرم‌افزار شما API یا خروجی استاندارد داشته باشد، بله. پیش از شروع امکانش را بررسی می‌کنیم و صریح می‌گوییم شدنی هست یا نه." },
        { q: "هزینه‌ی طراحی سایت فروشگاهی چقدر است؟", a: "به تعداد نوع محصول، روش ارسال، اتصال‌ها و میزان اختصاصی بودن طرح بستگی دارد. نیازتان را بنویسید تا برای نسخه‌ی اول و مرحله‌های بعد جدا برآورد بدهیم." },
      ],
    },
    en: {
      h1: "Online stores",
      lead: "A store that's easy to browse and quick to pay in, with every order, product and customer in one panel for you.",
      out: ["catalogue and search", "cart and discounts", "online payment", "orders and stock", "order notifications"],
      gets: {
        h: "What the store does",
        items: [
          ["Complete product pages", "Photos, price, stock, variants and answers to the questions that stop a purchase."],
          ["Search and filters", "Customers reach what they want in a few taps."],
          ["Short checkout", "As few steps as possible between cart and payment."],
          ["Payment", "Connected to a bank gateway or payment provider, with every result recorded."],
          ["Order panel", "New, shipping and returned orders, each with its status."],
          ["Sales reports", "Best sellers, low stock, and sales by day and month."],
        ],
      },
      blocks: [
        {
          h: "Start small",
          p: ["Products, a cart, payment and an order panel are enough to begin selling. Discounts, reviews and accounting links come next, based on how real customers behave."],
        },
        {
          h: "Selling courses and digital goods",
          p: ["Delivery can be automatic. For TOG Academy, a SpotPlayer licence is created and delivered as soon as the payment goes through."],
        },
      ],
      faq: [
        { q: "Can I import my existing products?", a: "Yes. If you have them in a spreadsheet or an older site, we can import them in bulk." },
        { q: "Can it connect to our stock or accounting software?", a: "If that software has an API or a standard export, yes. We check before starting and tell you plainly whether it can be done." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "web-development": {
    title: "برنامه‌نویسی وبسایت و توسعه‌ی وب",
    description: "برنامه‌نویسی وبسایت با React، Next.js، Vue، Python و Laravel: فرانت‌اند، بک‌اند، API و دیتابیس؛ برای سایت تازه یا تکمیل پروژه‌ی نیمه‌کاره.",
    fa: {
      h1: "برنامه‌نویسی وبسایت و توسعه‌ی وب",
      lead: "برنامه‌نویسی سایت را از رابط کاربری تا سرور انجام می‌دهیم: فرانت‌اند، بک‌اند، API، دیتابیس و استقرار، با کدی که برنامه‌نویس بعدی هم بتواند بخواند.",
      out: ["فرانت‌اند: React و Next.js", "بک‌اند: Python و Laravel", "دیتابیس: PostgreSQL", "استقرار: Docker و Linux", "تست و بازبینی کد"],
      gets: {
        h: "در برنامه‌نویسی وب چه کار می‌کنیم؟",
        items: [
          ["فرانت‌اند", "پیاده‌سازی رابط کاربری با React، Next.js، Vue و Nuxt؛ واکنش‌گرا، سریع و راست‌چین."],
          ["بک‌اند", "منطق برنامه، حساب کاربری، سطح دسترسی و پردازش داده با Python، Django و Laravel."],
          ["API", "طراحی و پیاده‌سازی API برای اپلیکیشن موبایل، پنل یا اتصال به نرم‌افزارهای دیگر."],
          ["دیتابیس", "مدل‌سازی داده در PostgreSQL و استفاده از Redis برای جاهایی که سرعت مهم است."],
          ["اتصال به سرویس‌ها", "درگاه پرداخت، پیامک، نقشه، SpotPlayer، تلگرام و هر سرویسی که API دارد."],
          ["استقرار", "راه‌اندازی روی سرور با Docker، گواهی SSL، نسخه‌ی پشتیبان و انتشار نسخه‌های بعدی."],
        ],
      },
      blocks: [
        {
          h: "از طرح آماده تا سایت واقعی",
          p: ["اگر طرح رابط کاربری را از قبل دارید (مثلاً در فیگما)، همان را پیاده می‌کنیم. اگر ندارید، [[ui-ux-design|طراحی UI/UX]] را هم در همین تیم انجام می‌دهیم تا بین طراح و برنامه‌نویس فاصله نیفتد."],
        },
        {
          h: "تکمیل پروژه‌ی نیمه‌کاره",
          p: ["پروژه‌ای که برنامه‌نویس قبلی رها کرده را هم بررسی می‌کنیم. روال کار این است:"],
          steps: [
            ["بررسی کد", "کد، دیتابیس و سرور را می‌بینیم و می‌نویسیم چه چیزی سالم است و چه چیزی خطر دارد."],
            ["تصمیم", "می‌گوییم ادامه دادن همان کد به‌صرفه است یا بازنویسی بخشی از آن؛ با دلیل و برآورد."],
            ["ادامه‌ی کار", "اول خطاهای مهم رفع می‌شود، بعد قابلیت‌های باقی‌مانده یکی‌یکی تحویل می‌شود."],
          ],
        },
        {
          h: "چرا کد تمیز به نفع شماست؟",
          p: ["کد شلخته در روز تحویل دیده نمی‌شود، چند ماه بعد دیده می‌شود؛ وقتی یک تغییر کوچک چند روز طول می‌کشد. ما کد را با TypeScript، نام‌گذاری روشن و تاریخچه‌ی گیت می‌نویسیم تا توسعه‌ی بعدی، با ما یا تیم دیگر، ساده بماند."],
        },
        {
          h: "سایت، نرم‌افزار یا وب‌اپلیکیشن؟",
          p: ["اگر چیزی بیشتر از سایت لازم دارید، صفحه‌های [[custom-software|نرم‌افزار اختصاصی]] و [[web-app|وب‌اپلیکیشن]] را ببینید. مرز این‌ها باریک است و در گفت‌وگوی اول مشخص می‌شود کدام به کارتان می‌آید."],
        },
      ],
      faq: [
        { q: "با چه زبان‌هایی برنامه‌نویسی می‌کنید؟", a: "در فرانت‌اند TypeScript با React، Next.js، Vue و Nuxt، و در بک‌اند Python، Django و Laravel. دیتابیس معمولاً PostgreSQL است." },
        { q: "فقط بخش فرانت‌اند یا بک‌اند را هم قبول می‌کنید؟", a: "بله. اگر بقیه‌ی کار را تیم خودتان انجام می‌دهد، می‌توانیم فقط یک بخش را بگیریم و روی قرارداد API با هم توافق کنیم." },
        { q: "برنامه‌نویسی سایت با طراحی سایت چه فرقی دارد؟", a: "طراحی سایت ظاهر و مسیر کاربر را مشخص می‌کند و برنامه‌نویسی آن را به سایتی تبدیل می‌کند که واقعاً کار می‌کند: فرم، پرداخت، حساب کاربری و پنل مدیریت. بیشتر پروژه‌ها هر دو را لازم دارند." },
        { q: "روی پروژه‌ی فعلی ما هم کار می‌کنید؟", a: "اول کد را بررسی می‌کنیم. اگر با ابزارهایی که مسلطیم نوشته شده باشد، ادامه می‌دهیم؛ در غیر این صورت صریح می‌گوییم." },
      ],
    },
    en: {
      h1: "Web development",
      lead: "We write the whole thing, from interface to server: front end, back end, APIs, database and deployment, in code the next developer can read.",
      out: ["front end: React, Next.js", "back end: Python, Laravel", "database: PostgreSQL", "deploy: Docker, Linux", "tests and code review"],
      gets: {
        h: "What we build",
        items: [
          ["Front end", "Interfaces in React, Next.js, Vue and Nuxt: responsive, fast and right-to-left ready."],
          ["Back end", "Application logic, accounts, permissions and data processing in Python, Django and Laravel."],
          ["APIs", "For mobile apps, panels and connections to other software."],
          ["Databases", "Data modelling in PostgreSQL, with Redis where speed matters."],
          ["Integrations", "Payment, SMS, maps, SpotPlayer, Telegram and anything else with an API."],
          ["Deployment", "Servers with Docker, SSL, backups and a safe way to ship new versions."],
        ],
      },
      blocks: [
        {
          h: "Taking over an unfinished project",
          steps: [
            ["Review", "We read the code, database and server setup, and write down what's sound and what's risky."],
            ["Decide", "Continue or rewrite a part of it, with reasons and an estimate."],
            ["Continue", "Serious bugs first, then the remaining features one by one."],
          ],
        },
      ],
      faq: [
        { q: "Can you do only the front end or the back end?", a: "Yes. If your own team does the rest, we agree on the API contract and take one side." },
        { q: "Which languages do you use?", a: "TypeScript with React, Next.js, Vue and Nuxt on the front end; Python, Django and Laravel on the back end; usually PostgreSQL for data." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "custom-software": {
    title: "سفارش برنامه‌نویسی و نرم‌افزار اختصاصی",
    description: "سفارش برنامه‌نویسی به یک تیم کامل: تحلیل، طراحی و ساخت نرم‌افزار اختصاصی تحت وب برای انبار، قرارداد، مطب، فروش و هر روندی که با اکسل پیش نمی‌رود.",
    fa: {
      h1: "سفارش برنامه‌نویسی و نرم‌افزار اختصاصی",
      lead: "وقتی نرم‌افزارهای آماده با روش کار شما جور نیستند، سامانه‌ای می‌سازیم که از روی همان روش نوشته شده باشد؛ تحت وب، چندکاربره و با دسترسی مشخص برای هر نقش.",
      out: ["تحلیل روند کار", "نسخه‌ی اول با قابلیت‌های ضروری", "نقش و سطح دسترسی", "گزارش و خروجی اکسل", "آموزش تیم شما"],
      gets: {
        h: "نرم‌افزار اختصاصی به چه کار می‌آید؟",
        items: [
          ["انبار و سفارش", "ورود و خروج کالا، ثبت سفارش، صف تأیید و صدور حواله؛ مثل سامانه‌ای که برای اترک ساختیم."],
          ["قرارداد و پروژه", "پرونده‌ی قرارداد، پیشرفت کار، صورت‌وضعیت و پرداخت در یک جا؛ مثل سامانه‌ی راهداری."],
          ["مطب و کلینیک", "نوبت، پرونده‌ی بیمار و هماهنگی پزشک و منشی؛ مثل سلامطب."],
          ["فروش و پیش‌فاکتور", "کاتالوگ محصول، سفارش مشتری و صدور پیش‌فاکتور از روی گوشی؛ مثل سامانه‌ی ثبت پیش‌فاکتور."],
          ["منابع انسانی", "حضور و غیاب، گزارش روزانه و درخواست‌ها، با گردش تأیید مدیر."],
          ["MVP استارتاپ", "نسخه‌ی کوچک و قابل استفاده از ایده‌ی شما تا زود با کاربر واقعی امتحانش کنید."],
        ],
      },
      blocks: [
        {
          h: "از کجا بفهمیم نرم‌افزار اختصاصی لازم داریم؟",
          p: ["اگر دو یا سه مورد از این‌ها برایتان آشناست، وقتش رسیده:"],
          list: ["یک فایل اکسل را چند نفر دست‌به‌دست می‌کنند و کسی نمی‌داند نسخه‌ی آخر کدام است.", "یک اطلاعات را در چند جا دوباره وارد می‌کنید.", "برای یک گزارش ساده باید از چند نفر بپرسید.", "نرم‌افزار آماده را خریده‌اید ولی تیم هنوز کنارش دفتر و اکسل دارد."],
        },
        {
          h: "سفارش برنامه‌نویسی چطور پیش می‌رود؟",
          steps: [
            ["شناخت روند کار", "با کسانی که هر روز کار را انجام می‌دهند حرف می‌زنیم و روند فعلی را می‌نویسیم."],
            ["تعریف نسخه‌ی اول", "ضروری‌ترین قابلیت‌ها جدا می‌شود و برای همان زمان و هزینه برآورد می‌دهیم."],
            ["ساخت مرحله‌به‌مرحله", "هر بخش که آماده شد امتحانش می‌کنید؛ اصلاح در این مرحله ارزان‌تر از آخر کار است."],
            ["راه‌اندازی و آموزش", "داده‌های قبلی منتقل می‌شود، تیم آموزش می‌بیند و سامانه جای روش قبلی را می‌گیرد."],
            ["توسعه", "با استفاده‌ی واقعی نیازهای تازه پیدا می‌شود و نسخه‌های بعدی از روی آن‌ها ساخته می‌شود."],
          ],
        },
        {
          h: "تیم برنامه‌نویسی یا فریلنسر؟",
          p: [
            "برای کارهای کوچک و مشخص، یک فریلنسر خوب کافی است. برای سامانه‌ای که قرار است سال‌ها کار کند، به طراح، برنامه‌نویس فرانت‌اند، برنامه‌نویس بک‌اند و کسی برای نگهداری سرور نیاز دارید.",
            "در سودو استودیو این‌ها یک تیم کوچک‌اند و شما با همان کسی حرف می‌زنید که کار را انجام می‌دهد. اگر یک نفر در دسترس نبود، بقیه پروژه را می‌شناسند.",
          ],
        },
      ],
      faq: [
        { q: "سفارش برنامه‌نویسی را از کجا شروع کنم؟", a: "لازم نیست مستندات فنی داشته باشید. در صفحه‌ی تماس بنویسید الان کار را چطور انجام می‌دهید و کجایش اذیت می‌کند؛ بقیه را با سؤال مشخص می‌کنیم." },
        { q: "نرم‌افزار روی گوشی هم کار می‌کند؟", a: "بله. سامانه‌ها تحت وب ساخته می‌شوند و روی موبایل، تبلت و کامپیوتر بدون نصب باز می‌شوند." },
        { q: "داده‌های اکسل ما منتقل می‌شود؟", a: "بله. ساختار فایل‌ها را بررسی می‌کنیم و داده‌ها پس از پاک‌سازی وارد سامانه می‌شود." },
        { q: "اگر وسط کار نیازمان عوض شد چه؟", a: "طبیعی است. چون کار مرحله‌به‌مرحله تحویل می‌شود، تغییر را در مرحله‌ی بعد می‌گنجانیم و اثرش بر زمان و هزینه را پیش از انجام می‌گوییم." },
      ],
    },
    en: {
      h1: "Custom software",
      lead: "When off-the-shelf software doesn't fit the way you work, we write a system that does: web-based, multi-user, with clear access for every role.",
      out: ["workflow analysis", "first version, essentials only", "roles and permissions", "reports and exports", "training for your team"],
      gets: {
        h: "What it's good for",
        items: [
          ["Stock and orders", "Goods in and out, orders, approval queues and issue slips, as in Atrak."],
          ["Contracts and projects", "Files, progress, statements and payments in one place, as in Rahdari."],
          ["Clinics", "Appointments, patient records and staff, as in SalamaTeb."],
          ["Sales", "Catalogue, customer orders and proformas from a phone, as in PishFactor."],
          ["People", "Attendance, daily reports and requests with manager approval."],
          ["Startup MVPs", "A small, usable version of your idea to test with real users early."],
        ],
      },
      blocks: [
        {
          h: "How a project runs",
          steps: [
            ["Learn", "We talk to the people who do the work every day and write down how it goes today."],
            ["Scope", "We pick the essentials for version one and estimate time and cost for exactly that."],
            ["Build in stages", "You try each part as it's finished, when changes are still cheap."],
            ["Launch", "Existing data is moved, your team is trained and the system takes over."],
          ],
        },
      ],
      faq: [
        { q: "Do we need a technical spec?", a: "No. Tell us how the work is done today and where it hurts. We'll work out the rest with questions." },
        { q: "What if our needs change midway?", a: "They often do. Work is delivered in stages, so changes go into the next one, and we tell you the effect on time and cost first." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "web-app": {
    title: "طراحی وب‌اپلیکیشن و پلتفرم آنلاین",
    description: "طراحی و ساخت وب‌اپلیکیشن: سامانه‌ی رزرو و نوبت‌دهی، بازارچه‌ی آنلاین و محصول اشتراکی (SaaS) که بدون نصب روی موبایل و دسکتاپ کار می‌کند.",
    fa: {
      h1: "طراحی وب‌اپلیکیشن و پلتفرم آنلاین",
      lead: "وب‌اپلیکیشن مثل اپ موبایل کار می‌کند ولی نصب نمی‌خواهد؛ کاربر آدرس را باز می‌کند و شروع می‌کند. پلتفرم رزرو، بازارچه و محصول آنلاین شما را به همین شکل می‌سازیم.",
      out: ["حساب کاربری و نقش‌ها", "رزرو و زمان‌بندی", "پرداخت آنلاین", "پنل برای هر گروه کاربر", "نصب روی صفحه‌ی گوشی (PWA)"],
      gets: {
        h: "چه پلتفرم‌هایی می‌سازیم؟",
        items: [
          ["رزرو و نوبت‌دهی", "انتخاب زمان خالی، پرداخت و یادآوری؛ برای پزشک، وکیل، باشگاه و آرایشگاه."],
          ["بازارچه‌ی چندفروشنده", "هر فروشنده پنل خودش را دارد و مشتری همه را یک‌جا می‌بیند."],
          ["محصول اشتراکی (SaaS)", "ثبت‌نام، پلن‌های اشتراک و فضای جدا برای هر مشتری."],
          ["پلتفرم آموزشی", "دوره، ویدئو، آزمون و پیگیری پیشرفت."],
          ["ابزار داخلی شرکت", "برنامه‌ای که فقط تیم شما از آن استفاده می‌کند."],
          ["نسخه‌ی قابل نصب", "با PWA آیکون برنامه روی صفحه‌ی گوشی می‌نشیند، بدون کافه‌بازار یا اپ‌استور."],
        ],
      },
      blocks: [
        {
          h: "وب‌اپلیکیشن یا اپ موبایل؟",
          table: {
            head: ["موضوع", "وب‌اپلیکیشن", "اپ موبایل (اندروید و iOS)"],
            rows: [
              ["نصب", "لازم نیست", "از فروشگاه برنامه"],
              ["هزینه‌ی ساخت", "یک نسخه برای همه‌ی دستگاه‌ها", "معمولاً نسخه‌ی جدا برای هر سیستم‌عامل"],
              ["به‌روزرسانی", "بلافاصله برای همه", "کاربر باید نسخه‌ی تازه را بگیرد"],
              ["پیدا شدن در گوگل", "بله", "فقط صفحه‌ی فروشگاه برنامه"],
              ["دسترسی به سخت‌افزار", "محدودتر", "کامل"],
            ],
          },
          end: "برای بیشتر کسب‌وکارها شروع با وب‌اپلیکیشن منطقی‌تر است. اگر بعد به اپ موبایل نیاز پیدا کردید، همان API و دیتابیس استفاده می‌شود.",
        },
        {
          h: "دو سمت یک پلتفرم",
          p: [
            "بیشتر پلتفرم‌ها دو گروه کاربر با خواسته‌ی متفاوت دارند. در وکیل‌وکیل، موکل می‌خواهد سریع وقت بگیرد و وکیل می‌خواهد روزش را مدیریت کند. در تنیسور هم بازیکن زمین رزرو می‌کند و مجموعه‌دار سالن را می‌گرداند.",
            "برای هر گروه مسیر و پنل جدا طراحی می‌کنیم، ولی هر دو روی یک داده کار می‌کنند تا چیزی دوبار وارد نشود.",
          ],
        },
        {
          h: "شروع با نسخه‌ی کوچک",
          p: ["پلتفرمی که همه‌ی ایده‌ها را با هم داشته باشد دیر منتشر می‌شود. پیشنهاد ما نسخه‌ای است که یک کار را کامل انجام دهد؛ مثلاً فقط رزرو و پرداخت. بازخورد اولین کاربرها نشان می‌دهد مرحله‌ی بعد چه باشد."],
        },
      ],
      faq: [
        { q: "وب‌اپلیکیشن با سایت چه فرقی دارد؟", a: "سایت بیشتر برای خواندن و معرفی است. در وب‌اپلیکیشن کاربر وارد حسابش می‌شود و کاری انجام می‌دهد: رزرو، خرید، ثبت اطلاعات یا مدیریت." },
        { q: "روی آیفون هم کار می‌کند؟", a: "بله. روی مرورگر آیفون، اندروید و کامپیوتر اجرا می‌شود و می‌توان آیکونش را به صفحه‌ی اصلی گوشی اضافه کرد." },
        { q: "اگر تعداد کاربرها زیاد شد چه؟", a: "معماری از ابتدا طوری چیده می‌شود که سرور و دیتابیس را بتوان جدا از هم تقویت کرد و لازم نباشد برنامه از نو نوشته شود." },
        { q: "پرداخت آنلاین و کیف پول هم دارد؟", a: "بله. اتصال به درگاه، کیف پول، تسویه با فروشنده‌ها و گزارش تراکنش‌ها را بسته به نیاز اضافه می‌کنیم." },
      ],
    },
    en: {
      h1: "Web apps and platforms",
      lead: "A web app works like a mobile app without the install: open the address and start. That's how we build booking platforms, marketplaces and online products.",
      out: ["accounts and roles", "booking and schedules", "online payment", "a panel per user group", "installable on phones (PWA)"],
      gets: {
        h: "What we build",
        items: [
          ["Booking", "Free slots, payment and reminders for doctors, lawyers, clubs and salons."],
          ["Marketplaces", "Each seller has a panel; customers see everything in one place."],
          ["SaaS products", "Sign-up, plans and a separate space for each customer."],
          ["Learning platforms", "Courses, video, quizzes and progress."],
          ["Internal tools", "Apps only your team uses."],
          ["Installable version", "As a PWA, the app's icon sits on the phone's home screen, no store needed."],
        ],
      },
      blocks: [
        {
          h: "Two sides of one platform",
          p: ["Most platforms serve two groups who want different things. On VakilVakil, clients want a quick appointment and lawyers want to run their day. We design a path and a panel for each, on top of the same data."],
        },
        {
          h: "Start with a small version",
          p: ["We suggest a first release that does one job completely, such as booking and payment. The first users will show you what comes next."],
        },
      ],
      faq: [
        { q: "How is a web app different from a website?", a: "A website is mostly for reading. In a web app people sign in and do something: book, buy, record or manage." },
        { q: "Does it work on iPhone?", a: "Yes. It runs in the browser on iPhone, Android and computers, and its icon can be added to the home screen." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "admin-panel": {
    title: "طراحی پنل مدیریت و داشبورد مدیریتی",
    description: "طراحی پنل مدیریت اختصاصی و داشبورد مدیریتی فارسی: سفارش، انبار، مشتری، گزارش و سطح دسترسی؛ برای سایت فعلی یا به‌صورت سامانه‌ی مستقل.",
    fa: {
      h1: "طراحی پنل مدیریت و داشبورد مدیریتی",
      lead: "پنلی می‌سازیم که کار روزانه‌ی تیم در آن با کمترین کلیک انجام شود و مدیر با یک نگاه بداند امروز چه خبر است.",
      out: ["داشبورد و نمودار", "جدول، فیلتر و جست‌وجو", "نقش و سطح دسترسی", "گردش تأیید", "خروجی اکسل و PDF"],
      gets: {
        h: "در پنل مدیریت چه چیزهایی هست؟",
        items: [
          ["داشبورد", "عددهای مهم روز، روند هفته و چیزهایی که منتظر تصمیم شما هستند."],
          ["جدول‌های کاربردی", "جست‌وجو، فیلتر، مرتب‌سازی و ویرایش سریع، بدون باز کردن ده صفحه."],
          ["سطح دسترسی", "هر نقش فقط بخش خودش را می‌بیند: انبار، فروش، مالی، مدیر."],
          ["گردش تأیید", "درخواست از ثبت تا تأیید نهایی مسیر مشخصی دارد و معلوم است دست چه کسی مانده."],
          ["گزارش", "گزارش‌های پرتکرار آماده است و خروجی اکسل یا PDF می‌گیرید."],
          ["اعلان", "خبر سفارش یا درخواست تازه با پیامک یا تلگرام می‌رسد."],
        ],
      },
      blocks: [
        {
          h: "پنل خوب از روی کار روزانه طراحی می‌شود",
          p: [
            "پیش از طراحی می‌پرسیم هر نفر صبح که سیستم را باز می‌کند اول چه کاری دارد. همان کار باید در صفحه‌ی اول باشد. بقیه‌ی امکانات یک قدم عقب‌تر می‌روند.",
            "نتیجه پنلی است که کارمند تازه‌وارد هم بدون دفترچه‌ی راهنما سر از کارش درمی‌آورد.",
          ],
        },
        {
          h: "پنل برای سایت فعلی یا سامانه‌ی مستقل",
          p: ["اگر سایت یا فروشگاه دارید، پنل را به دیتابیس یا API همان وصل می‌کنیم. اگر هنوز همه‌چیز در اکسل است، پنل به‌صورت یک [[custom-software|نرم‌افزار اختصاصی]] مستقل ساخته می‌شود و داده‌ها به آن منتقل می‌شود."],
        },
        {
          h: "نمونه‌ی واقعی",
          p: ["در سامانه‌ی راهداری، قراردادها، نقشه‌ی مسیر، صورت‌وضعیت‌ها و موازنه‌ی مصالح در یک داشبورد جمع شده و هر نقش فقط چیزی را می‌بیند که باید تأیید کند. در اترک هم انبار، سفارش و بارگیری با صف‌های تأیید فروش و مالی به هم وصل‌اند."],
        },
      ],
      faq: [
        { q: "برای سایتی که الان داریم پنل می‌سازید؟", a: "بله، اگر به دیتابیس یا کد سایت دسترسی بدهید. اول ساختارش را بررسی می‌کنیم و می‌گوییم اتصال مستقیم بهتر است یا ساخت API." },
        { q: "پنل روی موبایل هم قابل استفاده است؟", a: "بله. صفحه‌های پرکاربرد برای گوشی جدا طراحی می‌شوند تا تأیید یک درخواست یا دیدن آمار بیرون از دفتر هم راحت باشد." },
        { q: "اطلاعات چقدر امن است؟", a: "ورود با رمز و سطح دسترسی، ارتباط رمزنگاری‌شده (SSL) و پشتیبان‌گیری منظم جزو کار است. اگر لازم باشد سامانه روی سرور خود شما نصب می‌شود." },
        { q: "می‌شود CRM هم در همین پنل داشت؟", a: "بله. پرونده‌ی مشتری، تاریخچه‌ی تماس، وضعیت پیگیری و یادآوری را به پنل اضافه می‌کنیم." },
      ],
    },
    en: {
      h1: "Admin panels and dashboards",
      lead: "Panels where daily work takes the fewest clicks, and a manager can tell at a glance how today is going.",
      out: ["dashboard and charts", "tables, filters, search", "roles and permissions", "approval flow", "Excel and PDF export"],
      gets: {
        h: "What's inside",
        items: [
          ["Dashboard", "Today's key numbers, the week's trend and what's waiting for you."],
          ["Useful tables", "Search, filter, sort and quick edits without opening ten pages."],
          ["Permissions", "Each role sees its own part: warehouse, sales, finance, manager."],
          ["Approvals", "A request has a clear path, and you can see whose turn it is."],
          ["Reports", "The ones you need often are ready, with Excel or PDF export."],
          ["Alerts", "New orders or requests reach you by SMS or Telegram."],
        ],
      },
      blocks: [
        {
          h: "Designed around the working day",
          p: ["We ask what each person does first in the morning and put that on the first screen. In Rahdari, contracts, routes, statements and materials share one dashboard, and each role sees only what it needs to approve."],
        },
      ],
      faq: [
        { q: "Can you add a panel to our existing site?", a: "Yes, with access to its database or code. We look at the structure first and tell you whether to connect directly or build an API." },
        { q: "Does it work on phones?", a: "Yes. The most used screens get their own phone layout." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "ui-ux-design": {
    title: "طراحی UI/UX سایت و اپلیکیشن",
    description: "طراحی رابط کاربری (UI) و تجربه‌ی کاربری (UX) برای سایت، اپلیکیشن و پنل؛ از نقشه‌ی مسیر کاربر تا طرح نهایی راست‌چین و آماده‌ی برنامه‌نویسی.",
    fa: {
      h1: "طراحی UI/UX سایت و اپلیکیشن",
      lead: "رابطی طراحی می‌کنیم که کاربر در آن گم نشود: مسیرهای کوتاه، متن روشن و ظاهری که به برند شما می‌خورد، آماده برای تحویل به برنامه‌نویس.",
      out: ["نقشه‌ی مسیر کاربر", "وایرفریم", "طرح نهایی موبایل و دسکتاپ", "نمونه‌ی قابل کلیک", "سیستم طراحی"],
      gets: {
        h: "خروجی طراحی رابط کاربری",
        items: [
          ["نقشه‌ی مسیر", "کاربر از کجا می‌آید، چه می‌خواهد و با چند قدم به آن می‌رسد."],
          ["وایرفریم", "اسکلت صفحه‌ها بدون رنگ، تا اول درباره‌ی محتوا و ترتیب به توافق برسیم."],
          ["طرح نهایی", "همه‌ی صفحه‌ها در موبایل و دسکتاپ، با حالت خطا، خالی و در حال بارگذاری."],
          ["نمونه‌ی قابل کلیک", "پیش از نوشتن حتی یک خط کد، مسیر را امتحان می‌کنید."],
          ["سیستم طراحی", "رنگ، فونت، دکمه و فرم یک‌دست، تا صفحه‌های بعدی هم هماهنگ بمانند."],
          ["تحویل به برنامه‌نویس", "اندازه‌ها، حالت‌ها و توضیح هر تعامل مشخص است؛ برای تیم ما یا تیم شما."],
        ],
      },
      blocks: [
        {
          h: "فرق UI و UX چیست؟",
          p: [
            "UX یا تجربه‌ی کاربری یعنی کاربر چقدر راحت به هدفش می‌رسد: ترتیب قدم‌ها، متن دکمه و چیزی که بعد از خطا می‌بیند. UI یا رابط کاربری ظاهر همان مسیر است: رنگ، فاصله، فونت و آیکون.",
            "سایتی که فقط UI خوبی دارد قشنگ است ولی فروش نمی‌سازد. سایتی که فقط UX خوبی دارد کار می‌کند ولی اعتماد نمی‌سازد. هر دو را با هم طراحی می‌کنیم.",
          ],
        },
        {
          h: "طراحی راست‌چین، نه ترجمه‌ی چپ‌چین",
          p: ["رابط فارسی فقط برعکس کردن رابط انگلیسی نیست. ارتفاع خط، اندازه‌ی فونت، عددها، جهت آیکون‌ها و چیدمان فرم فرق می‌کند. طرح فارسی را از اول راست‌چین می‌کشیم و نسخه‌ی انگلیسی را جدا تنظیم می‌کنیم."],
        },
        {
          h: "بهبود رابط محصول فعلی",
          p: ["اگر محصولتان کاربر دارد ولی در یک جای مشخص رهایش می‌کنند، لازم نیست همه‌چیز از نو طراحی شود. همان مسیر را بررسی می‌کنیم، دلیل‌های احتمالی را می‌نویسیم و طرح اصلاح‌شده‌ی همان بخش را تحویل می‌دهیم."],
        },
      ],
      faq: [
        { q: "فقط طراحی را انجام می‌دهید و برنامه‌نویسی با خودمان؟", a: "بله. فایل طرح با اندازه‌ها و حالت‌های هر بخش تحویل داده می‌شود و به سؤال‌های برنامه‌نویس شما هم جواب می‌دهیم." },
        { q: "چند بار می‌توانیم اصلاح بخواهیم؟", a: "در هر مرحله اصلاح داریم و تعدادش را پیش از شروع مشخص می‌کنیم. چون وایرفریم را اول تأیید می‌کنید، تغییرهای بزرگ به آخر کار نمی‌افتد." },
        { q: "لوگو و هویت بصری هم طراحی می‌کنید؟", a: "بله. لوگو، رنگ و سیستم بصری را هم انجام می‌دهیم و اگر برند شما آماده است، بر اساس همان جلو می‌رویم." },
        { q: "طراحی UI/UX چه تأثیری بر فروش دارد؟", a: "مسیر کوتاه‌تر و متن روشن‌تر باعث می‌شود افراد کمتری وسط کار رها کنند. اندازه‌ی این اثر به محصول شما بستگی دارد و بهتر است با آمار پیش و پس از تغییر سنجیده شود." },
      ],
    },
    en: {
      h1: "UI/UX design",
      lead: "Interfaces people don't get lost in: short paths, clear words and a look that fits your brand, ready to hand to a developer.",
      out: ["user flows", "wireframes", "phone and desktop design", "clickable prototype", "design system"],
      gets: {
        h: "What you get",
        items: [
          ["User flows", "Where people come from, what they want and how many steps it takes."],
          ["Wireframes", "Pages without colour, so we agree on content and order first."],
          ["Final design", "Every page on phone and desktop, including error, empty and loading states."],
          ["Clickable prototype", "Try the path before a single line of code is written."],
          ["Design system", "Consistent colour, type, buttons and forms for everything that comes later."],
          ["Developer hand-off", "Sizes, states and notes on each interaction, for our team or yours."],
        ],
      },
      blocks: [
        {
          h: "Right-to-left, designed that way",
          p: ["A Persian interface isn't an English one flipped over. Line height, type size, numerals, icon direction and form layout all change. We draw the Persian version right-to-left from the start and tune the English one separately."],
        },
      ],
      faq: [
        { q: "Can you design only, and we build it?", a: "Yes. You get the design file with sizes and states, and we answer your developers' questions." },
        { q: "Do you design logos too?", a: "Yes: logo, colours and visual identity. If your brand is ready, we work from it." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "telegram-bot": {
    title: "ساخت ربات تلگرام و اتوماسیون کسب‌وکار",
    description: "ساخت ربات تلگرام برای فروش، ثبت سفارش و پشتیبانی، همراه با پنل مدیریت؛ و اتوماسیون کارهای تکراری با اتصال سایت، اکسل، CRM و پیام‌رسان‌ها.",
    fa: {
      h1: "ساخت ربات تلگرام و اتوماسیون کسب‌وکار",
      lead: "سفارش و سؤال مشتری را ربات جواب می‌دهد و کارهای کپی‌پیستی را اسکریپت. شما فقط چیزی را می‌بینید که واقعاً به تصمیم آدم نیاز دارد.",
      out: ["ربات فروش و ثبت سفارش", "پاسخ خودکار پشتیبانی", "پنل مدیریت ربات", "اتصال به سایت و اکسل", "گزارش زمان‌بندی‌شده"],
      gets: {
        h: "ربات و اتوماسیون چه کاری می‌کند؟",
        items: [
          ["ربات فروش", "نمایش محصول، ثبت سفارش، پرداخت و پیگیری، داخل خود تلگرام."],
          ["ربات پشتیبانی", "جواب سؤال‌های پرتکرار و سپردن بقیه به پشتیبان، با تاریخچه‌ی گفت‌وگو."],
          ["ربات نوبت‌دهی", "انتخاب زمان، یادآوری و لغو؛ بدون تماس تلفنی."],
          ["اعلان برای تیم", "سفارش تازه، خطای سایت یا موجودی کم بلافاصله در گروه کاری شما."],
          ["اتصال ابزارها", "فرم سایت به شیت، سفارش به CRM، پرداخت به حسابداری."],
          ["پنل مدیریت", "کاربرها، سفارش‌ها و پیام‌ها را در مرورگر می‌بینید و مدیریت می‌کنید."],
        ],
      },
      blocks: [
        {
          h: "کدام کار را اول خودکار کنیم؟",
          p: ["کاری که این سه ویژگی را دارد معمولاً زودتر از بقیه جواب می‌دهد:"],
          list: ["هر روز تکرار می‌شود.", "قاعده‌اش مشخص است و کمتر استثنا دارد.", "اشتباه انسانی در آن هزینه دارد؛ مثل فاکتور، موجودی و پیگیری سفارش."],
          end: "یک کار را کامل خودکار کنید و بعد سراغ بعدی بروید. چند اتوماسیون نیمه‌کاره بیشتر از کار دستی وقت می‌گیرد.",
        },
        {
          h: "نمونه: بات بازار اکانت بازی",
          p: ["باتی ساختیم که خرید و فروش اکانت بازی، سفارش، کیف پول و پرداخت را داخل پیام‌رسان انجام می‌دهد. پشت آن یک [[admin-panel|داشبورد مدیریتی]] و پنل‌های جدا برای پشتیبان‌ها قرار دارد تا هر سفارش مسئول مشخصی داشته باشد."],
        },
        {
          h: "ربات تلگرام یا سایت؟",
          p: ["ربات زودتر راه می‌افتد و مشتری همان‌جایی است که هر روز پیام می‌دهد. سایت در گوگل پیدا می‌شود، اعتماد بیشتری می‌سازد و به یک پیام‌رسان وابسته نیست. خیلی از کسب‌وکارها هر دو را دارند و با یک پنل مشترک اداره می‌کنند."],
        },
      ],
      faq: [
        { q: "ساخت ربات تلگرام چقدر زمان می‌برد؟", a: "ربات ساده‌ی پاسخ‌گویی کوتاه‌ترین زمان را می‌برد و ربات فروش با پرداخت و پنل مدیریت بیشترین را. بعد از دیدن فهرست امکانات زمان دقیق می‌دهیم." },
        { q: "ربات به پرداخت آنلاین وصل می‌شود؟", a: "بله. کاربر از داخل ربات به درگاه می‌رود و بعد از پرداخت، نتیجه خودکار در ربات و پنل ثبت می‌شود." },
        { q: "برای بله یا پیام‌رسان‌های دیگر هم ربات می‌سازید؟", a: "اگر پیام‌رسان API رسمی برای ربات داشته باشد، بله. منطق اصلی مشترک می‌ماند و فقط بخش اتصال تغییر می‌کند." },
        { q: "ربات روی چه سروری اجرا می‌شود؟", a: "روی سرور شما یا سروری که برایتان راه‌اندازی می‌کنیم. راه‌اندازی، پایش و پشتیبان‌گیری با ماست." },
      ],
    },
    en: {
      h1: "Telegram bots and automation",
      lead: "A bot takes the orders and common questions, scripts take the copy-and-paste. You only see what really needs a person.",
      out: ["sales and order bot", "support replies", "bot admin panel", "links to site and sheets", "scheduled reports"],
      gets: {
        h: "What it can do",
        items: [
          ["Sales bot", "Products, orders, payment and tracking inside Telegram."],
          ["Support bot", "Answers common questions and passes the rest to a person, with the history."],
          ["Booking bot", "Pick a time, get a reminder, cancel, no phone call."],
          ["Team alerts", "New orders, site errors or low stock in your work group at once."],
          ["Connected tools", "Site form to sheet, order to CRM, payment to accounting."],
          ["Admin panel", "Users, orders and messages in the browser."],
        ],
      },
      blocks: [
        {
          h: "What to automate first",
          p: ["Something you do every day, with clear rules, where a mistake costs money: invoices, stock, order tracking. Finish one before starting the next."],
        },
      ],
      faq: [
        { q: "Can the bot take payments?", a: "Yes. The user goes to the payment page from the bot, and the result is recorded in the bot and the panel automatically." },
        { q: "Where does the bot run?", a: "On your server or one we set up for you. We handle setup, monitoring and backups." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  seo: {
    title: "سئو سایت، سئوی فنی و افزایش سرعت",
    description: "سئو سایت از سمت برنامه‌نویس: رفع ایرادهای فنی، افزایش سرعت، ساختار صفحه‌ها، داده‌ی ساختاریافته و سرچ کنسول؛ بدون قول رتبه‌ی یک.",
    fa: {
      h1: "سئو سایت، سئوی فنی و افزایش سرعت",
      lead: "بخشی از سئو را فقط برنامه‌نویس می‌تواند درست کند: سرعت، ساختار و چیزی که ربات گوگل واقعاً از صفحه می‌خواند. ما همان بخش را انجام می‌دهیم.",
      out: ["بررسی فنی کامل سایت", "سرعت و Core Web Vitals", "ساختار عنوان و آدرس", "داده‌ی ساختاریافته", "سرچ کنسول و نقشه‌ی سایت"],
      gets: {
        h: "در بهینه‌سازی سایت چه کار می‌کنیم؟",
        items: [
          ["بررسی فنی", "صفحه‌هایی که ایندکس نشده‌اند، خطاهای ۴۰۴، محتوای تکراری و آدرس‌های اشتباه را پیدا می‌کنیم."],
          ["افزایش سرعت سایت", "تصویر، فونت و اسکریپت سبک می‌شود و شاخص‌های Core Web Vitals بهتر می‌شود."],
          ["نقشه‌ی کلمات کلیدی", "هر موضوع یک صفحه‌ی مشخص می‌گیرد تا صفحه‌های خودتان با هم رقابت نکنند."],
          ["عنوان و توضیح", "برای هر صفحه عنوان و توضیحی نوشته می‌شود که هم درست باشد و هم ارزش کلیک داشته باشد."],
          ["داده‌ی ساختاریافته", "با Schema به گوگل می‌گوییم هر صفحه محصول است، خدمت است یا مقاله."],
          ["لینک‌های داخلی", "صفحه‌های مرتبط به هم وصل می‌شوند تا کاربر و گوگل هر دو راه را پیدا کنند."],
        ],
      },
      blocks: [
        {
          h: "چرا رتبه‌ی یک را تضمین نمی‌کنیم؟",
          p: ["رتبه را گوگل تعیین می‌کند و به رقیب‌ها، محتوا، اعتبار سایت و لینک‌هایی که می‌گیرید هم بستگی دارد. کسی که رتبه‌ی یک را تضمین می‌کند یا روی عبارتی بی‌رقیب قول می‌دهد یا از روش‌هایی استفاده می‌کند که سایت را به خطر می‌اندازد. ما فهرست کارهایی را که انجام می‌دهیم و نتیجه‌ی قابل اندازه‌گیری هر کدام را می‌نویسیم."],
        },
        {
          h: "نتیجه‌ی سئو کی دیده می‌شود؟",
          p: ["اصلاح‌های فنی و سرعت زودتر اثر می‌گذارند، چون به خزش دوباره‌ی گوگل بستگی دارند. رشد رتبه در عبارت‌های پررقابت چند ماه زمان می‌برد و بدون محتوای خوب و مداوم اتفاق نمی‌افتد. پیشرفت را هر ماه از روی سرچ کنسول می‌بینید."],
        },
        {
          h: "سئو از روز اول یا بعد از انتشار؟",
          p: ["ارزان‌ترین زمان برای سئو وقتی است که سایت ساخته می‌شود. در [[web-design|طراحی سایت]] این موارد جزو خود کار است و هزینه‌ی جدا ندارد. اگر سایت آماده‌ای دارید، از بررسی فنی شروع می‌کنیم و کارها را به ترتیب اثر انجام می‌دهیم."],
        },
      ],
      faq: [
        { q: "سئوی فنی با سئوی محتوا چه فرقی دارد؟", a: "سئوی فنی مربوط به خود سایت است: سرعت، ساختار، ایندکس و کد. سئوی محتوا یعنی نوشتن مطلبی که جواب جستجوی کاربر باشد. اولی کار ماست و برای دومی ساختار و موضوع‌ها را پیشنهاد می‌دهیم." },
        { q: "سایت وردپرسی را هم بهینه می‌کنید؟", a: "بله. قالب و افزونه‌های سنگین، تصویرها، کش و ساختار صفحه‌ها را بررسی می‌کنیم. اگر مشکل از خود قالب باشد همان را می‌گوییم." },
        { q: "برای شروع سئو چه دسترسی‌ای لازم دارید؟", a: "دسترسی به گوگل سرچ کنسول و مدیریت سایت. اگر سرچ کنسول ندارید، راه‌اندازی‌اش اولین قدم است." },
        { q: "سرعت سایت روی رتبه اثر دارد؟", a: "بله، ولی یکی از چند عامل است. اثر مستقیم‌ترش روی کاربر است: صفحه‌ای که دیر باز شود پیش از خوانده‌شدن بسته می‌شود." },
      ],
    },
    en: {
      h1: "Technical SEO and speed",
      lead: "Part of SEO can only be fixed by a developer: speed, structure and what Google's crawler really reads. That's the part we do.",
      out: ["full technical audit", "speed and Core Web Vitals", "titles and addresses", "structured data", "Search Console and sitemap"],
      gets: {
        h: "What we work on",
        items: [
          ["Audit", "Pages missing from the index, 404s, duplicate content and wrong addresses."],
          ["Speed", "Lighter images, fonts and scripts, and better Core Web Vitals."],
          ["Keyword map", "One page per subject, so your own pages don't compete."],
          ["Titles and descriptions", "Accurate ones that are worth clicking."],
          ["Structured data", "Schema that tells Google what each page is."],
          ["Internal links", "Related pages connected for people and crawlers."],
        ],
      },
      blocks: [
        {
          h: "Why we don't promise first place",
          p: ["Google decides, and it also depends on your competitors, your content, your site's reputation and the links it earns. We write down the work we'll do and how each part will be measured."],
        },
        {
          h: "When you'll see results",
          p: ["Technical fixes show first, once Google crawls the pages again. Competitive phrases take months and steady, useful content."],
        },
      ],
      faq: [
        { q: "Do you optimise WordPress sites?", a: "Yes. We look at the theme, plugins, images, caching and structure. If the theme itself is the problem, we'll say so." },
        { q: "What access do you need?", a: "Google Search Console and the site's admin. If you don't have Search Console yet, that's step one." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "website-support": {
    title: "پشتیبانی سایت و نگهداری وبسایت",
    description: "پشتیبانی سایت بعد از انتشار: هاست و دامنه، نسخه‌ی پشتیبان، به‌روزرسانی امنیتی، رفع خطا و افزودن امکانات؛ حتی برای سایتی که ما نساخته‌ایم.",
    fa: {
      h1: "پشتیبانی سایت و نگهداری وبسایت",
      lead: "سایت بعد از انتشار هم به مراقبت نیاز دارد. از هاست و پشتیبان‌گیری تا رفع خطا و اضافه کردن بخش تازه، یک نفر مشخص جواب شما را می‌دهد.",
      out: ["پایش در دسترس بودن سایت", "نسخه‌ی پشتیبان منظم", "به‌روزرسانی امنیتی", "رفع خطا", "توسعه‌ی امکانات تازه"],
      gets: {
        h: "پشتیبانی سایت شامل چیست؟",
        items: [
          ["هاست و دامنه", "تمدید به‌موقع، تنظیم DNS، گواهی SSL و جابه‌جایی به هاست بهتر."],
          ["نسخه‌ی پشتیبان", "پشتیبان منظم در جایی جدا از سرور، و امتحان اینکه واقعاً قابل بازگردانی است."],
          ["امنیت و به‌روزرسانی", "بسته‌ها و سرور به‌روز می‌مانند و دسترسی‌های قدیمی بسته می‌شود."],
          ["رفع خطا", "خطا را گزارش می‌کنید یا خودمان در پایش می‌بینیم؛ علتش را پیدا و رفع می‌کنیم."],
          ["تغییر محتوا", "اگر وقت کار با پنل را ندارید، متن و تصویر را برایتان عوض می‌کنیم."],
          ["توسعه", "صفحه‌ی تازه، فرم تازه، اتصال به سرویس تازه؛ با برآورد جدا پیش از شروع."],
        ],
      },
      blocks: [
        {
          h: "پشتیبانی سایتی که ما نساخته‌ایم",
          p: ["قبول می‌کنیم، ولی اول باید سایت را بشناسیم. یک بررسی کوتاه انجام می‌دهیم: کد، سرور، پشتیبان‌ها و خطاهای فعلی. بعد می‌گوییم چه چیزی فوری است و نگهداری ماهانه چه کارهایی دارد."],
        },
        {
          h: "نشانه‌هایی که سایت به رسیدگی نیاز دارد",
          list: ["مرورگر هشدار «ناامن» می‌دهد یا گواهی SSL منقضی شده است.", "نمی‌دانید آخرین نسخه‌ی پشتیبان کی گرفته شده.", "سایت گاهی باز نمی‌شود و کسی خبر ندارد.", "فرم تماس پیام نمی‌فرستد و تازه از زبان مشتری فهمیده‌اید.", "کسی که سایت را ساخته دیگر جواب نمی‌دهد."],
        },
        {
          h: "وقتی سایت بیشتر از پشتیبانی لازم دارد",
          p: ["اگر سایت کند است، [[seo|بهینه‌سازی و سرعت]] را جدا بررسی می‌کنیم. اگر پایه‌اش آن‌قدر قدیمی است که هر تغییر کوچک جای دیگری را خراب می‌کند، [[web-design|طراحی دوباره]] از ادامه‌ی تعمیر ارزان‌تر تمام می‌شود و همین را با دلیل می‌گوییم."],
        },
      ],
      faq: [
        { q: "سایتی را که شرکت دیگری ساخته پشتیبانی می‌کنید؟", a: "بله، بعد از یک بررسی اولیه. اگر سایت با ابزاری ساخته شده باشد که در آن تخصص نداریم، از همان ابتدا می‌گوییم." },
        { q: "سایتم هک شده؛ چه کار کنم؟", a: "رمزها را عوض کنید، چیزی را پاک نکنید و با ما تماس بگیرید. اول راه نفوذ را پیدا می‌کنیم و بعد سایت را از نسخه‌ی سالم برمی‌گردانیم؛ در غیر این صورت دوباره تکرار می‌شود." },
        { q: "برای هر سایتی پشتیبانی ماهانه لازم است؟", a: "به سایت بستگی دارد. اگر قطعی یا خطای سایت برایتان هزینه دارد، نگهداری منظم می‌ارزد. برای یک سایت معرفی ساده، رسیدگی موردی هم ممکن است کافی باشد." },
        { q: "جابه‌جایی هاست باعث قطعی سایت می‌شود؟", a: "سایت را اول روی سرور تازه راه می‌اندازیم و امتحان می‌کنیم، بعد دامنه را تغییر می‌دهیم. به این شکل قطعی به کمترین حد می‌رسد." },
      ],
    },
    en: {
      h1: "Website support",
      lead: "A site needs looking after once it's live. From hosting and backups to fixes and new features, you have one person to call.",
      out: ["uptime monitoring", "regular backups", "security updates", "bug fixes", "new features"],
      gets: {
        h: "What support covers",
        items: [
          ["Hosting and domains", "Renewals on time, DNS, SSL and moves to a better host."],
          ["Backups", "Kept away from the server, and tested to make sure they restore."],
          ["Security and updates", "Packages and server stay current; old access is closed."],
          ["Fixes", "Reported by you or caught by monitoring, then traced and fixed."],
          ["Content changes", "No time for the panel? We'll make the change for you."],
          ["New work", "New pages, forms or integrations, estimated before we start."],
        ],
      },
      blocks: [
        {
          h: "Sites we didn't build",
          p: ["We take them on after a short review of the code, server, backups and current errors. Then we tell you what's urgent and what monthly care would include."],
        },
      ],
      faq: [
        { q: "Does every site need monthly support?", a: "It depends. If downtime or errors cost you money, regular care pays off. For a simple company page, help when something comes up may be enough." },
        { q: "Will moving hosts take the site down?", a: "We set it up and test it on the new server first, then switch the domain, which keeps downtime to a minimum." },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  "website-cost": {
    title: "هزینه‌ی طراحی سایت و عوامل مؤثر بر قیمت",
    description: "قیمت طراحی سایت به چه چیزهایی بستگی دارد؟ مقایسه‌ی سایت شرکتی، فروشگاهی و نرم‌افزار، هزینه‌های جانبی، و راه گرفتن برآورد دقیق.",
    fa: {
      h1: "هزینه‌ی طراحی سایت به چه چیزهایی بستگی دارد؟",
      lead: "قیمت طراحی سایت عدد ثابتی ندارد، ولی حساب‌وکتاب دارد. این صفحه می‌گوید چه چیزی هزینه را بالا و پایین می‌برد و چطور برآوردی بگیرید که وسط کار عوض نشود.",
      out: ["تعداد و نوع صفحه‌ها", "میزان اختصاصی بودن طرح", "امکانات و اتصال‌ها", "محتوا و زبان‌ها", "پشتیبانی بعد از انتشار"],
      gets: {
        h: "شش عامل اصلی در قیمت سایت",
        items: [
          ["تعداد صفحه‌های متفاوت", "ده صفحه با یک چیدمان کار یک صفحه را دارد؛ ده صفحه با ده چیدمان، کار ده صفحه."],
          ["طرح اختصاصی یا آماده", "طراحی از صفر زمان بیشتری می‌برد، ولی نتیجه مخصوص شماست."],
          ["امکانات", "فرم تماس ساده است؛ حساب کاربری، پرداخت، رزرو و جست‌وجوی پیشرفته هر کدام یک بخش جداست."],
          ["اتصال به نرم‌افزارهای دیگر", "حسابداری، انبار، پیامک و درگاه. مستندات خوب کار را کوتاه و مستندات ناقص آن را طولانی می‌کند."],
          ["محتوا", "اگر متن و عکس آماده باشد هزینه کمتر می‌شود. تولید محتوا، ترجمه و عکاسی جداگانه حساب می‌شود."],
          ["زمان تحویل", "پروژه‌ی فوری به نفرات بیشتری در یک زمان نیاز دارد."],
        ],
      },
      blocks: [
        {
          h: "مقایسه‌ی هزینه در انواع سایت",
          p: ["این جدول از کم‌هزینه به پرهزینه مرتب شده و نشان می‌دهد در هر نوع، پول بیشتر صرف چه چیزی می‌شود:"],
          table: {
            head: ["نوع پروژه", "بیشترین سهم کار", "چه چیزی هزینه را بالا می‌برد"],
            rows: [
              ["صفحه‌ی فرود", "طراحی و متن", "انیمیشن و فرم‌های خاص"],
              ["سایت شرکتی", "طراحی صفحه‌ها", "چندزبانه بودن و تعداد چیدمان"],
              ["فروشگاه اینترنتی", "سبد خرید، پرداخت و پنل سفارش", "اتصال به انبار، حسابداری و ارسال"],
              ["پلتفرم و وب‌اپلیکیشن", "منطق برنامه و حساب کاربری", "چند گروه کاربر و پنل جدا برای هر کدام"],
              ["نرم‌افزار سازمانی", "تحلیل روند و گردش تأیید", "تعداد نقش، گزارش و انتقال داده"],
            ],
          },
        },
        {
          h: "هزینه‌هایی که معمولاً فراموش می‌شود",
          list: ["دامنه و هاست که هر سال تمدید می‌شود.", "پنل پیامک و کارمزد درگاه پرداخت.", "تولید محتوا، عکاسی و ترجمه.", "پشتیبانی، به‌روزرسانی و نسخه‌ی پشتیبان.", "تغییرهایی که بعد از شروع کار اضافه می‌شود."],
          end: "در برآورد ما هر بخشی که بیرون از هزینه‌ی ساخت است جدا نوشته می‌شود تا بدانید سال بعد چه پرداختی دارید.",
        },
        {
          h: "چطور هزینه را کم کنیم؟",
          p: ["ارزان‌ترین کار، نساختن چیزی است که فعلاً لازم ندارید. پیشنهاد ما این است:"],
          steps: [
            ["نسخه‌ی اول را کوچک بگیرید", "فقط امکاناتی که بدون آن‌ها نمی‌توانید شروع کنید."],
            ["محتوا را آماده کنید", "متن و عکس آماده هم هزینه را کم می‌کند و هم زمان را."],
            ["تصمیم‌ها را پیش از کدنویسی بگیرید", "تغییر در طرح چند ساعت و تغییر در کد آماده چند روز وقت می‌برد."],
          ],
        },
        {
          h: "وقتی دو قیمت خیلی فرق دارند",
          p: ["از هر دو بپرسید: طرح اختصاصی است یا قالب؟ پنل مدیریت و نسخه‌ی موبایل جزو قیمت است؟ چند دور اصلاح دارد؟ بعد از تحویل خطاها را چه کسی رفع می‌کند؟ دامنه و کد به نام چه کسی است؟ معمولاً اختلاف قیمت در جواب همین سؤال‌هاست."],
        },
      ],
      faq: [
        { q: "قیمت طراحی سایت در سال ۱۴۰۵ چقدر است؟", a: "عدد ثابتی که برای همه درست باشد وجود ندارد و قیمت‌های اعلام‌شده در بازار هم خیلی متفاوت‌اند، چون دامنه‌ی کار یکی نیست. نیازتان را بنویسید تا بر اساس همان برآورد بدهیم." },
        { q: "هزینه پیش از شروع مشخص می‌شود؟", a: "بله. پس از گفت‌وگو درباره‌ی نیازتان، پیش از شروع کار برآوردی شفاف از هزینه و زمان می‌گیرید. اگر در طول کار چیزی اضافه شود، اثرش را جدا می‌گوییم." },
        { q: "پرداخت مرحله‌ای است؟", a: "کار به مرحله‌های مشخص تقسیم می‌شود و زمان پرداخت‌ها پیش از شروع با شما توافق می‌شود." },
        { q: "برای گرفتن برآورد چه بنویسم؟", a: "کسب‌وکارتان چیست، سایت باید چه کاری انجام دهد، دو یا سه سایت مشابه که می‌پسندید و اینکه چه زمانی لازمش دارید. همین چهار مورد برای شروع کافی است." },
      ],
    },
    en: {
      h1: "What a website costs, and why",
      lead: "There's no fixed price for a website, but there is a logic to it. Here's what moves the cost up or down and how to get an estimate that holds.",
      out: ["number of layouts", "custom design or theme", "features and integrations", "content and languages", "support after launch"],
      gets: {
        h: "Six things that set the price",
        items: [
          ["Different layouts", "Ten pages on one layout is one page of work; ten layouts is ten."],
          ["Custom or ready-made", "Designing from scratch takes longer, and the result is yours alone."],
          ["Features", "A contact form is simple. Accounts, payment, booking and search are each a job of their own."],
          ["Integrations", "Accounting, stock, SMS, payment. Good documentation makes them quick."],
          ["Content", "Ready text and photos lower the cost; writing, translation and photography are extra."],
          ["Deadline", "Urgent work needs more people at once."],
        ],
      },
      blocks: [
        {
          h: "Costs people forget",
          list: ["domain and hosting, every year", "SMS and payment fees", "content, photos and translation", "support, updates and backups", "changes added after work has started"],
        },
        {
          h: "How to spend less",
          p: ["Keep the first version small, have your text and photos ready, and make decisions before the coding starts: changing a design takes hours, changing finished code takes days."],
        },
      ],
      faq: [
        { q: "Will I know the cost before you start?", a: "Yes. After we talk through what you need, you get a clear estimate of cost and time before any work begins. Anything added later is estimated separately." },
        { q: "What should I write to get one?", a: "What your business does, what the site should do, two or three sites you like and when you need it." },
      ],
    },
  },
};
