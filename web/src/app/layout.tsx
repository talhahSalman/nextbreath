import type { Metadata } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL("https://nextbreath.vercel.app"),
  title: "NextBreath · Know your air before you breathe it",
  description: "Live 72-hour smog forecasts and simple health advice for 11 cities across Pakistan, powered by an RNN and an LSTM trained from scratch.",
  openGraph: {
    title: "NextBreath · Know your air before you breathe it",
    description: "Live 72-hour smog forecasts and health advice for Pakistan.",
    url: "https://nextbreath.vercel.app", siteName: "NextBreath", type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
