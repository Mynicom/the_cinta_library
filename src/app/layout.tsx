import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { getLocale } from "@/lib/locale";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: {
    default: "The Cinta Library",
    template: "%s - The Cinta Library",
  },
  description:
    "The Cinta Library - a catalogue of books and materials on Southeast Asian cultures, arts, music, and beyond.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${inter.variable} ${newsreader.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-charcoal antialiased">{children}</body>
    </html>
  );
}
