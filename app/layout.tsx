import type { Metadata } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Myeongseong Kim — AI Developer",
  description: "Building useful things with AI across machine learning, native apps, and practical software.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "Myeongseong Kim — AI Developer",
    description: "Building useful things with AI across machine learning, native apps, and practical software.",
    type: "website",
    images: [{ url: "/og.png", width: 1536, height: 1024, alt: "Myeongseong Kim portfolio and four pinned projects" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Myeongseong Kim — AI Developer",
    description: "Building useful things with AI across machine learning, native apps, and practical software.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${hanken.variable} ${jetbrains.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
