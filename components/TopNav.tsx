"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "판매", emoji: "🧾" },
  { href: "/records", label: "판매 기록", emoji: "📊" },
  { href: "/products", label: "상품 관리", emoji: "🍪" },
] as const;

export function TopNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#EADBC8] bg-[#FFFBF6]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-[#4A2C1D] sm:text-xl"
        >
          <span className="text-2xl" aria-hidden="true">
            🍪
          </span>
          <span>세바쿠</span>
          <span className="hidden text-xs font-medium text-[#8C654C] sm:inline">
            세상을 바꾸는 쿠키
          </span>
        </Link>

        <nav aria-label="주 메뉴" className="flex items-center gap-1.5 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors sm:gap-1.5 sm:px-4 sm:py-2 sm:text-sm ${
                  isActive
                    ? "bg-[#6B3F23] text-[#FFFDF9] shadow-sm"
                    : "text-[#6B3F23] hover:bg-[#F5E9DA]"
                }`}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
