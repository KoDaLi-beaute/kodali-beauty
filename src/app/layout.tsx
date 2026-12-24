import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "KoDaLi — Дом косметологии",
  description: "Дом косметологии KoDaLi. Процедуры для лица, цены и запись по телефону. Наталья Зарянкова, ул. Народная, 11В.",
  openGraph: { title: "KoDaLi — Дом косметологии", description: "Время и внимание для вашей кожи.", type: "website", locale: "ru_RU" }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ru"><body>{children}</body></html>; }
