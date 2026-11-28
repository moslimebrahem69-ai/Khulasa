import type { Metadata, Viewport } from "next";
import { El_Messiri, IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";

const display = El_Messiri({ subsets: ["arabic", "latin"], variable: "--font-display", display: "swap" });
const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-body", display: "swap" });
const read = Noto_Naskh_Arabic({ subsets: ["arabic", "latin"], variable: "--font-read", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "خلاصة | لخّص أي فيديو يوتيوب",
  description: "الصق رابط فيديو يوتيوب واحصل على خلاصة وفصول بأوقات ونقاط رئيسية وأسئلة اختبار، وتقدر تسأل عن الفيديو. يشتغل على الموبايل واللابتوب.",
  appleWebApp: { capable: true, title: "خلاصة", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#1B1F3B", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${display.variable} ${body.variable} ${read.variable}`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
