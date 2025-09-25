import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "서울 지하철 실시간 도착 정보",
  description: "서울 지하철 실시간 도착 정보를 확인할 수 있는 웹 앱입니다.",
  keywords: "지하철, 서울, 실시간, 도착정보, 교통, 지하철역",
  authors: [{ name: "Seoul Subway Info" }],
  manifest: "/manifest.json",
  themeColor: "#000000",
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={inter.className}>
        <div className="min-h-screen bg-black text-white">{children}</div>
      </body>
    </html>
  );
}
