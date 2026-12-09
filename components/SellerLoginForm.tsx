"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signInSellerAction } from "@/app/actions";

export function SellerLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await signInSellerAction({ email, password });
      if (result.ok) {
        router.refresh();
      } else {
        setError(result.error ?? "로그인에 실패했습니다.");
      }
    });
  }

  return (
    <div className="mx-auto max-w-md py-6 sm:py-10">
      <section className="rounded-2xl border border-[#EADBC8] bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-5 text-center">
          <div className="mb-2 text-4xl" aria-hidden="true">
            🔐
          </div>
          <h1 className="text-xl font-extrabold text-[#4A2C1D]">
            판매자 로그인
          </h1>
          <p className="mt-1 text-xs text-[#8C654C]">
            상품 추가·수정·삭제는 등록된 판매자만 이용할 수 있습니다.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#FECACA] bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]"
          >
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="seller-email"
              className="mb-1 block text-xs font-bold text-[#6B3F23]"
            >
              판매자 이메일
            </label>
            <input
              id="seller-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seller@example.com"
              className="w-full rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3.5 py-2.5 text-sm text-[#3D2417] outline-none focus:border-[#D97706] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="seller-password"
              className="mb-1 block text-xs font-bold text-[#6B3F23]"
            >
              비밀번호
            </label>
            <input
              id="seller-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              className="w-full rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3.5 py-2.5 text-sm text-[#3D2417] outline-none focus:border-[#D97706] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-[#D97706] py-3 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:opacity-60"
          >
            {isPending ? "확인 중..." : "로그인"}
          </button>
        </form>
      </section>
    </div>
  );
}
