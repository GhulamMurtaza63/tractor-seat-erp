import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageContext";

export const metadata: Metadata = {
  title: "ٹریکٹر سیٹ کور بزنس مینجمنٹ سسٹم | Tractor Seat Cover ERP",
  description: "پاکستان کی معروف ٹریکٹر سیٹ کور مینوفیکچرنگ کمپنی کے لیے اعلیٰ ترین ای آر پی اور سی آر ایم سسٹم",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ur" dir="rtl" className="h-full">
      <body className="min-h-full flex flex-col font-urdu-sans antialiased">
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
