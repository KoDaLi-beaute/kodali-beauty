import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://kodali-cosmetolog.ru/";
const shareTitle = "KoDaLi — косметолог Наталья Зарянкова";
const shareDescription = "Прайс на услуги косметолога. Эстетическая косметология в Минусинске.";
const shareImage = `${siteUrl}images/kodali-og.webp`;

export const metadata: Metadata = {
  title: shareTitle,
  description: shareDescription,
  alternates: { canonical: siteUrl },
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    type: "website",
    url: siteUrl,
    locale: "ru_RU",
    images: [{ url: shareImage, width: 1648, height: 928, alt: "KoDaLi — Дом косметологии. Косметолог Наталья Зарянкова. Прайс услуг" }]
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage]
  }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ru"><body>{children}</body></html>; }
