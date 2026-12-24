import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "KoDaLi Админ",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/kodali-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/kodali-512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: "/icons/kodali-apple-touch-icon.png"
  },
  appleWebApp: { capable: true, title: "KoDaLi", statusBarStyle: "default" },
  robots: { index: false, follow: false, noarchive: true }
};

export const viewport: Viewport = {
  themeColor: "#25292b",
  colorScheme: "light"
};

export default function AdminLayout({ children }: { children: React.ReactNode }) { return children; }
