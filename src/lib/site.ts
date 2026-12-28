/** Public address of the site. NEXT_PUBLIC_SITE_URL overrides it if set. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ovacure.in").replace(/\/+$/, "");
export const SITE_NAME = "Ova Cure";
export const SITE_DESCRIPTION =
  "Ova Cure is a women's health platform for India: understand your cycle, talk to a registered gynaecologist online, and get early access to PCOS/PCOD, pregnancy planning and menopause care.";
