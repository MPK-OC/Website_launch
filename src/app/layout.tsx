import type { Metadata } from "next";
import { Cormorant_Garamond, Lobster_Two, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/components/UserProvider";

const inter = Plus_Jakarta_Sans({ variable: "--font-inter", subsets: ["latin"] });
// The Ova Cure wordmark is set in this script face, as in the original logo.
const brand = Lobster_Two({ variable: "--font-brand-script", subsets: ["latin"], weight: ["700"], style: ["italic"] });
const accent = Cormorant_Garamond({ variable: "--font-accent", subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Ova Cure: period tracker & online gynaecologist",
  description:
    "Add your last 3 periods in under a minute, get predictions and early warnings, and talk to a verified gynaecologist online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${inter.variable} ${accent.variable} ${brand.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  );
}
