import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AkhadaAI — Voice-First Hinglish AI Gym & Accountability Coach",
  description:
    "Built for the Sarvam Year-End Hackathon (Resolution 02: Hit the Gym) using Saaras v4, Sarvam 105B, Bulbul v4 Flash, Sarvam Prism, Document AI, and Mayura.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#0B0C1E] text-[#F5F6FF] flex flex-col">
        {children}
      </body>
    </html>
  );
}
