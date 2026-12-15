import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { PortfolioProvider } from "@/components/portfolio/PortfolioProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://felix-manufacturing-portfolio.vercel.app"),
  title: "Felix Z — Manufacturing Operations & Independent Work",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <head><link rel="license" href="/credits.txt" /></head>
      <body className="min-h-full">
        <PortfolioProvider>
            {children}
          </PortfolioProvider>
      </body>
    </html>
  );
}
