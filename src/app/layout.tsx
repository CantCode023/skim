import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800", "900"] });

export const metadata: Metadata = {
  title: "Skim — Swipe. Read. Grow.",
  description:
    "Skim turns thoughtful articles into a calm reading habit — skim the feed, read in a focused reader, and make it stick with a quick quiz and your own takeaway.",
  icons: { icon: "/skim-icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#0f1b3e",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${fredoka.variable} ${nunito.variable} antialiased`}>
        <main>{children}</main>
        <BottomNav />
        <Analytics />
      </body>
    </html>
  );
}
