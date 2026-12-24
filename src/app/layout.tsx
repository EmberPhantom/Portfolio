import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { profile } from "@/data/profile";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.website),
  title: {
    default: `${profile.name}: AI Engineer, Backend Engineer & Founder`,
    template: `%s | ${profile.name}`,
  },
  description:
    "Portfolio of Pranay Chandra, AI engineer, backend developer, and CTO at AnserTech. Building voice agent orchestration (OBI), sandboxed AI security tools (SkillSentry), real-time platforms, and interactive systems.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: profile.website,
    siteName: profile.name,
    title: `${profile.name}: AI Engineer, Backend Engineer & Founder`,
    description: profile.heroSummary,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name}: AI Engineer, Backend Engineer & Founder`,
    description: profile.heroSummary,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0c0c0d",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
