"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={isPending}
      className="rounded-xl border border-[#EADBC8] bg-white px-3.5 py-2 text-xs font-bold text-[#6B3F23] shadow-sm transition-colors hover:bg-[#F5E9DA] disabled:opacity-60"
    >
      {isPending ? "불러오는 중..." : "🔄 새로고침"}
    </button>
  );
}
