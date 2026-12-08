/* How to reach sudo studio — one place for every page (footer, CTA band,
   contact page, portfolios). */
export const CONTACT = {
  email: "sudostudio.contact@gmail.com",
  /** shown as written; dialled in international form */
  phone: { display: "09131596949", tel: "+989131596949" },
  telegram: { handle: "sudostudio_support", url: "https://t.me/sudostudio_support" },
  linkedin: "https://www.linkedin.com/company/lumian-team/",
} as const;

export const mailto = (subject?: string, body?: string) => {
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join("&");
  return `mailto:${CONTACT.email}${q ? `?${q}` : ""}`;
};

/* eNamad trust seal — the exact markup eNamad issued for this domain.
   Not shown at the moment (the footer box was removed on request); render
   it with dangerouslySetInnerHTML wherever it should appear again. */
export const ENAMAD_HTML = `<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=8624965&Code=toFSFeiT52qtICSdRUTKX9dLc0yvYn4a'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=8624965&Code=toFSFeiT52qtICSdRUTKX9dLc0yvYn4a' alt='' style='cursor:pointer' code='toFSFeiT52qtICSdRUTKX9dLc0yvYn4a'></a>`;
