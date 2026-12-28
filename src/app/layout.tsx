import type { Metadata, Viewport } from "next";
import { Newsreader, Plus_Jakarta_Sans, Red_Hat_Display } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/components/UserProvider";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Plus_Jakarta_Sans({ variable: "--font-inter", subsets: ["latin"] });
// The "ovacure." wordmark is set in this bold geometric face.
const brand = Red_Hat_Display({ variable: "--font-brand-face", subsets: ["latin"], weight: ["900"] });
const accent = Newsreader({ variable: "--font-accent", subsets: ["latin"], weight: ["400"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ova Cure: period tracker & online gynaecologist",
  description:
    "Add your last 3 periods in under a minute, get predictions and early warnings, and talk to a verified gynaecologist online.",
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    url: "/",
    title: "Ova Cure: women's health platform for India",
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "Ova Cure: women's health platform for India", description: SITE_DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#2a1640" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning className={`${inter.variable} ${accent.variable} ${brand.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  );
}
