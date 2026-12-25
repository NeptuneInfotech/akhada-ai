import type { Metadata } from "next";
import {
  Playfair_Display,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
} from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "AkhadaAI — Voice-First Hinglish AI Gym & Accountability Coach",
  description:
    "Built by NeptuneInfotech for the Sarvam Year-End Hackathon (Resolution 02: Hit the Gym). Powered by Saaras v4, Sarvam 105B, Bulbul v4 Flash, Sarvam Prism, Document AI & Mayura.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${mono.variable} ${devanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FBF6EC] text-[#1A2A31] flex flex-col">
        {children}
      </body>
    </html>
  );
}
