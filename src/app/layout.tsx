import type { Metadata } from "next";
import { Pixelify_Sans, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/components/UserProvider";

// 8-bit type: Pixelify Sans is readable at body sizes, Press Start 2P is for headings and the logo.
const pixel = Pixelify_Sans({ variable: "--font-pixel", subsets: ["latin"] });
const press = Press_Start_2P({ variable: "--font-press", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Ova Cure: period tracker & online gynaecologist",
  description:
    "Add your last 3 periods in under a minute, get predictions and early warnings, and talk to a verified gynaecologist online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${pixel.variable} ${press.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  );
}
