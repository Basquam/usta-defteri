import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Usta Defteri",
  description: "Küçük servis ekipleri için dijital servis defteri.",
  manifest: "/manifest.webmanifest",
  applicationName: "Usta Defteri",
  metadataBase: new URL("https://usta-defteri-demo.vercel.app"),
  openGraph: {
    title: "Usta Defteri",
    description: "WhatsApp'tan gelen servis işlerini kaybetmemek için dijital servis defteri.",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    title: "Usta Defteri",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#174c40",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
