import type { Metadata } from "next";
import "./globals.css";
import { getLang } from "@/lib/i18n";
import { LangProvider } from "@/components/i18n/LangProvider";

export const metadata: Metadata = {
  title: "TenaExpress - Care & Technician Registration",
  description:
    "Request care at home or register as a technician with TenaExpress.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Active UI language (English or Amharic), persisted in the `tena_lang` cookie.
  const lang = await getLang();

  return (
    <html lang={lang}>
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">
        <LangProvider initialLang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
