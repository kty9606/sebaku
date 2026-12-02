import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { TopNav } from "@/components/TopNav";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "세바쿠 계산대 | 세상을 바꾸는 쿠키",
  description: "세바쿠(세상을 바꾸는 쿠키) 매장용 계산대 웹앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-[#FDF8F2] text-[#3D2417]">
        <TopNav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
          {children}
        </main>
      </body>
    </html>
  );
}
