import type { Metadata } from "next";
import { Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "نظام المحاسبة المتكامل",
  description: "نظام محاسبي متكامل يدعم شجرة الحسابات IFRS وميزان المراجعة والقوائم المالية",
  keywords: ["محاسبة", "IFRS", "ميزان المراجعة", "القوائم المالية", "شجرة الحسابات"],
  authors: [{ name: "فريق المحاسبة" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${notoSansArabic.variable} font-sans antialiased bg-background text-foreground`}
        style={{ fontFamily: "var(--font-arabic), sans-serif" }}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
