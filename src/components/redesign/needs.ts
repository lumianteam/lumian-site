/* What each person in the crowd asks for. One entry per sprite cell, in the
   same order as /images/peeps/crowd.webp (5 columns × 4 rows), and each
   request fits how that character looks. */

export type Need = {
  tag: string; // kind of request
  need: string; // what the person says
  cmd: string; // the command we run for it
  reply: string; // what they say once it's delivered
};

type Bi = { cmd: string; fa: [string, string, string]; en: [string, string, string] };

const PEOPLE: Bi[] = [
  /* 0 · bob cut, sunglasses: fashion label */
  { cmd: "sudo build store --brand=fashion", fa: ["برند پوشاک", "برای برند لباسم یه فروشگاه آنلاین شیک می‌خوام", "فروش آنلاینم دو برابر شد!"], en: ["Fashion label", "I need a sleek online store for my clothing brand", "My online sales doubled!"] },
  /* 1 · curly hair, explaining: on the move */
  { cmd: "sudo ship pwa --mobile-first", fa: ["اپ موبایل", "می‌خوام کل کارم رو از گوشی مدیریت کنم", "حالا کل کسب‌وکارم تو جیبمه."], en: ["Mobile app", "I want to run my whole business from my phone", "My business fits in my pocket now."] },
  /* 2 · glasses, buttoned shirt: accountant */
  { cmd: "sudo automate invoices --daily", fa: ["حسابداری", "فاکتورها رو هر روز دستی وارد می‌کنیم…", "روزی سه ساعت وقتمون آزاد شد."], en: ["Accounting", "We still type every invoice by hand…", "We got three hours a day back."] },
  /* 3 · sunglasses, arms crossed: impatient manager */
  { cmd: "sudo optimize site --speed=max", fa: ["سرعت سایت", "سایتمون کنده و مشتری‌ها می‌پرن", "الان زیر یک ثانیه باز می‌شه!"], en: ["Performance", "Our site is slow and customers leave", "It loads in under a second now!"] },
  /* 4 · bald, beard, hoodie: developer */
  { cmd: "sudo deploy --docker --zero-downtime", fa: ["زیرساخت", "سرورمون هر هفته از دسترس خارج می‌شه", "یک ماهه حتی یه ثانیه قطعی نداشتیم."], en: ["Infrastructure", "Our server goes down every week", "Not a second of downtime in a month."] },
  /* 5 · hat and scarf: photographer */
  { cmd: "sudo create portfolio --gallery", fa: ["پورتفولیو", "برای عکس‌هام یه سایت شخصی خاص می‌خوام", "کارفرماها خودشون پیدام می‌کنن."], en: ["Portfolio", "I want a one-of-a-kind site for my photos", "Clients find me on their own now."] },
  /* 6 · top knot, hoodie: café owner */
  { cmd: "sudo deploy menu --qr", fa: ["منوی دیجیتال", "منوی کافه‌م رو با QR آنلاین کنم", "مشتری‌ها عاشق منوی جدید شدن."], en: ["Digital menu", "I want my café menu online with a QR code", "Guests love the new menu."] },
  /* 7 · braids, tee: teacher */
  { cmd: "sudo build academy --courses", fa: ["آکادمی آنلاین", "برای کلاس‌هام یه سایت آموزش آنلاین لازم دارم", "ثبت‌نام‌ها سه برابر شد."], en: ["Online academy", "I need a site to sell my courses", "Sign-ups tripled."] },
  /* 8 · with a cup: home baker */
  { cmd: "sudo build shop --orders=auto", fa: ["شیرینی خانگی", "می‌خوام شیرینی‌های خونگیم رو آنلاین بفروشم", "سفارش‌ها خودکار میان، من فقط می‌پزم!"], en: ["Home bakery", "I want to sell my home-made pastries online", "Orders arrive on their own. I just bake!"] },
  /* 9 · beard, shirt, coffee: lawyer */
  { cmd: "sudo launch platform --consult", fa: ["مشاوره حقوقی", "می‌خوام موکل‌ها آنلاین وقت مشاوره بگیرن", "تقویمم برای یک ماه پر شد."], en: ["Legal advice", "I want clients to book consultations online", "My calendar is full for a month."] },
  /* 10 · glasses, dark top: doctor */
  { cmd: "sudo ship booking --clinic", fa: ["نوبت‌دهی", "برای کلینیکم نوبت‌دهی آنلاین لازم دارم", "منشی‌مون دیگه پشت تلفن گیر نیست."], en: ["Booking", "My clinic needs online appointments", "Our front desk is finally off the phone."] },
  /* 11 · top knot, glasses, beard: data person */
  { cmd: "sudo create dashboard --realtime", fa: ["داشبورد", "می‌خوام فروش رو لحظه‌ای ببینم", "همه‌چی جلوی چشممه."], en: ["Dashboard", "I want to see sales in real time", "Everything is right in front of me."] },
  /* 12 · cardigan: shop owner */
  { cmd: "sudo deploy bot --telegram", fa: ["ربات تلگرام", "سفارش‌ها از تلگرام میاد و گم می‌شن", "دیگه هیچ سفارشی گم نمی‌شه."], en: ["Telegram bot", "Orders come in on Telegram and get lost", "Not a single order lost since."] },
  /* 13 · long hair, shirt: HR */
  { cmd: "sudo build panel --hr", fa: ["منابع انسانی", "استخدام‌ها رو هنوز با اکسل پیش می‌بریم", "استخدام نصف زمان می‌بره."], en: ["HR", "We still track hiring in spreadsheets", "Hiring takes half the time now."] },
  /* 14 · on her phone: busy with messages */
  { cmd: "sudo train assistant --24/7", fa: ["پشتیبانی", "به همه‌ی پیام‌های مشتری‌ها نمی‌رسیم", "شبانه‌روز به مشتری‌ها جواب داده می‌شه."], en: ["Support", "We can't keep up with customer messages", "Customers get answers around the clock."] },
  /* 15 · curls, goatee, jacket: musician */
  { cmd: "sudo launch tickets --events", fa: ["بلیت‌فروشی", "برای کنسرت‌هامون بلیت‌فروشی آنلاین می‌خوام", "بلیت‌ها تو یه ساعت تموم شد!"], en: ["Ticketing", "We need online ticketing for our gigs", "Sold out in an hour!"] },
  /* 16 · young, tee: founder */
  { cmd: "sudo ship mvp --fast", fa: ["استارتاپ", "برای ایده‌م یه MVP سریع می‌خوام", "دو هفته بعد جلوی سرمایه‌گذار بودیم."], en: ["Startup", "I need a quick MVP for my idea", "We pitched investors two weeks later."] },
  /* 17 · hat, mustache, coffee: roaster */
  { cmd: "sudo build store --shipping", fa: ["فروشگاه قهوه", "می‌خوام قهوه‌هام رو به کل کشور بفروشم", "از همه‌ی شهرها سفارش داریم."], en: ["Coffee shop", "I want to sell my coffee nationwide", "We get orders from every city."] },
  /* 18 · mustache, tee: repair shop */
  { cmd: "sudo create tracker --live", fa: ["پیگیری سفارش", "می‌خوام مشتری‌ها وضعیت تعمیر رو آنلاین ببینن", "تماس‌ها نصف شد، رضایت دو برابر."], en: ["Order tracking", "I want customers to track repairs online", "Half the calls, twice the happy customers."] },
];

export const needsFor = (lang: "fa" | "en"): Need[] =>
  PEOPLE.map((p) => {
    const [tag, need, reply] = p[lang];
    return { tag, need, cmd: p.cmd, reply };
  });
