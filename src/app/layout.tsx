import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Echoes from Beyond — Hear Their Voice Again",
  description:
    "Upload a photo and a 15-second voice clip of someone you've lost. AI creates a heartfelt message in their cloned voice, and their photo comes alive to deliver it.",
  keywords: [
    "memorial",
    "voice cloning",
    "AI",
    "grief",
    "family",
    "memory",
    "Kiroween",
  ],
  openGraph: {
    title: "Echoes from Beyond — Hear Their Voice Again",
    description:
      "The people we lose never truly leave. They just need a way to speak again.",
    type: "website",
    siteName: "Echoes from Beyond",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
