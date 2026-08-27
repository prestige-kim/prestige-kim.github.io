import type { Metadata } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { headers } from "next/headers";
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

const baseMetadata: Metadata = {
  title: "Myeongseong Kim — AI Developer",
  description: "Personal portfolio of Myeongseong Kim.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || requestHeaders.get("host");
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol === "http" ? "http" : "https";
  const imageUrl = host ? `${protocol}://${host}/og.png` : undefined;

  return {
    ...baseMetadata,
    openGraph: {
      title: "Myeongseong Kim — AI Developer",
      description: "Building useful things with AI across machine learning, native apps, and practical software.",
      type: "website",
      images: imageUrl
        ? [{ url: imageUrl, width: 1536, height: 1024, alt: "Myeongseong Kim portfolio and four pinned projects" }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: "Myeongseong Kim — AI Developer",
      description: "Building useful things with AI across machine learning, native apps, and practical software.",
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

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
