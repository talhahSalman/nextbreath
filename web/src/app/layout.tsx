import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], variable: "--font-instrument" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL("https://nextbreath.vercel.app"),
  title: "NextBreath · See tomorrow's air, today",
  description: "72-hour PM2.5 smog forecasts and lung-health guidance for 11 Pakistani cities, powered by an RNN and an LSTM trained from scratch.",
  openGraph: {
    title: "NextBreath · See tomorrow's air, today",
    description: "Live 72-hour smog forecasts and health advice for Pakistan.",
    url: "https://nextbreath.vercel.app", siteName: "NextBreath", type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
