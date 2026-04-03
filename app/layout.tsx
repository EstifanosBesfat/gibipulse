import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

// Disable preloading to avoid unused-font warnings; we only need the variable.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "GibiPulse",
  description: "AI-powered campus crisis dashboard for Bahir Dar University",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
