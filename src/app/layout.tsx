import type { Metadata, Viewport } from "next";
import { PwaSetup } from "@/components/pwa";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chi Tiêu",
  description: "Ghi thu chi bằng giọng nói",
  manifest: "/manifest.json",
  applicationName: "Chi Tiêu",
  appleWebApp: { capable: true, title: "Chi Tiêu", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="font-sans antialiased">
        {children}
        <PwaSetup />
      </body>
    </html>
  );
}
