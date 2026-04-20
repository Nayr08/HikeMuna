import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HikeMuna | Tara, hike muna.",
  description:
    "Discover affordable Philippine hikes, join trusted organizers, and track your trail progress.",
  applicationName: "HikeMuna",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "HikeMuna",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#123b31",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-[#f6f0e4]">{children}</body>
    </html>
  );
}
