"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { completeSaleAction } from "@/app/actions";
import { formatKRW } from "@/lib/format";
import type { Product } from "@/lib/store";

interface PosClientProps {
  products: Product[];
}

export function PosClient({ products }: PosClientProps) {
  const router = useRouter();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const cartItems = products
    .filter((product) => (cart[product.id] ?? 0) > 0)
    .map((product) => {
      const quantity = cart[product.id];
      return {
        product,
        quantity,
        subtotal: product.price * quantity,
      };
    });

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.subtotal, 0);

  function addToCart(productId: string) {
    setFeedback(null);
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] ?? 0) + 1,
    }));
  }

  function updateQuantity(productId: string, delta: number) {
    setFeedback(null);
    setCart((prev) => {
      const nextQty = (prev[productId] ?? 0) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: nextQty };
    });
  }

  function clearCart() {
    setCart({});
    setMobileExpanded(false);
    setFeedback(null);
  }

  function handleCompleteSale() {
    if (cartItems.length === 0 || isPending) return;

    const payload = cartItems.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
    }));

    startTransition(async () => {
      const result = await completeSaleAction(payload);
      if (result.ok) {
        setCart({});
        setMobileExpanded(false);
        setFeedback({
          type: "success",
          message: `${formatKRW(totalAmount)} 판매가 완료되었습니다!`,
        });
        router.refresh();
      } else {
        setFeedback({
          type: "error",
          message: result.error ?? "판매 처리 중 오류가 발생했습니다.",
        });
      }
    });
  }

  return (
    <div className="pb-40 lg:pb-0">
      {feedback && (
        <div
          role="status"
          className={`mb-4 flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold shadow-sm ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#DCFCE7] text-[#166534]"
              : "border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]"
          }`}
        >
          <span>
            {feedback.type === "success" ? "✅ " : "⚠️ "}
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-3 text-xs underline opacity-80 hover:opacity-100"
          >
            닫기
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        {/* 상품 카드 영역 */}
        <section aria-label="쿠키 메뉴">
          <div className="mb-3 flex items-center justify-between">
            <h1 className="text-lg font-bold text-[#4A2C1D] sm:text-xl">
              쿠키 메뉴
            </h1>
            <span className="text-xs font-medium text-[#8C654C]">
              카드를 눌러 주문서에 담으세요
            </span>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DFC7AE] bg-white p-10 text-center text-sm text-[#8C654C]">
              등록된 상품이 없습니다. 상단의 <strong>상품 관리</strong> 메뉴에서
              쿠키를 추가해 주세요.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {products.map((product) => {
                const qtyInCart = cart[product.id] ?? 0;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addToCart(product.id)}
                    className={`group relative flex flex-col items-center justify-between rounded-2xl border bg-white p-4 text-center shadow-sm transition-all active:scale-[0.98] sm:p-5 ${
                      qtyInCart > 0
                        ? "border-[#D97706] ring-2 ring-[#FDE68A]"
                        : "border-[#EADBC8] hover:border-[#D97706]/60 hover:shadow-md"
                    }`}
                  >
                    {qtyInCart > 0 && (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-[#D97706] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                        {qtyInCart}
                      </span>
                    )}
                    <span
                      className="mb-2 text-4xl transition-transform group-hover:scale-110 sm:text-5xl"
                      aria-hidden="true"
                    >
                      {product.emoji}
                    </span>
                    <span className="line-clamp-2 text-sm font-bold text-[#3D2417] sm:text-base">
                      {product.name}
                    </span>
                    <span className="mt-1.5 text-sm font-extrabold text-[#B45309] tabular-nums sm:text-base">
                      {formatKRW(product.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* PC 우측 고정 영수증형 주문서 */}
        <aside
          aria-label="주문서"
          className="hidden rounded-2xl border border-[#EADBC8] bg-white p-5 shadow-sm lg:sticky lg:top-20 lg:block"
        >
          <div className="flex items-center justify-between border-b border-dashed border-[#EADBC8] pb-3">
            <h2 className="text-lg font-extrabold text-[#4A2C1D]">
              🧾 주문서
            </h2>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-[#8C654C] hover:text-[#4A2C1D] hover:underline"
              >
                전체 비우기
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#9C7B63]">
              선택된 쿠키가 없습니다.
            </div>
          ) : (
            <ul className="my-3 max-h-[360px] divide-y divide-[#F5EBE0] overflow-y-auto pr-1">
              {cartItems.map(({ product, quantity, subtotal }) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#3D2417]">
                      <span className="mr-1.5">{product.emoji}</span>
                      {product.name}
                    </p>
                    <p className="text-xs text-[#8C654C] tabular-nums">
                      {formatKRW(product.price)} × {quantity} ={" "}
                      <strong className="text-[#4A2C1D]">
                        {formatKRW(subtotal)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`${product.name} 수량 감소`}
                      onClick={() => updateQuantity(product.id, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EADBC8] bg-[#FDF8F2] text-base font-bold text-[#6B3F23] hover:bg-[#F5E9DA]"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`${product.name} 수량 증가`}
                      onClick={() => updateQuantity(product.id, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EADBC8] bg-[#FDF8F2] text-base font-bold text-[#6B3F23] hover:bg-[#F5E9DA]"
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-dashed border-[#EADBC8] pt-4">
            <div className="mb-4 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#6B3F23]">
                합계 ({totalCount}개)
              </span>
              <span className="text-2xl font-extrabold text-[#4A2C1D] tabular-nums">
                {formatKRW(totalAmount)}
              </span>
            </div>

            <button
              type="button"
              disabled={cartItems.length === 0 || isPending}
              onClick={handleCompleteSale}
              className="w-full rounded-xl bg-[#D97706] py-3.5 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:cursor-not-allowed disabled:bg-[#E5D5C3] disabled:text-[#9C7B63]"
            >
              {isPending ? "처리 중..." : "판매 완료"}
            </button>
          </div>
        </aside>
      </div>

      {/* 모바일 하단 고정 주문 바 */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#EADBC8] bg-[#FFFBF6]/95 px-4 py-3 shadow-[0_-4px_16px_rgba(74,44,29,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto max-w-6xl">
          {cartItems.length > 0 && mobileExpanded && (
            <div className="mb-3 max-h-52 overflow-y-auto rounded-xl border border-[#EADBC8] bg-white p-3">
              <div className="mb-2 flex items-center justify-between border-b border-dashed border-[#EADBC8] pb-2">
                <span className="text-xs font-bold text-[#6B3F23]">
                  담긴 상품 ({totalCount}개)
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-[#8C654C] underline"
                >
                  전체 비우기
                </button>
              </div>
              <ul className="divide-y divide-[#F5EBE0]">
                {cartItems.map(({ product, quantity, subtotal }) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#3D2417]">
                        {product.emoji} {product.name}
                      </p>
                      <p className="text-xs text-[#8C654C] tabular-nums">
                        {formatKRW(subtotal)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`${product.name} 수량 감소`}
                        onClick={() => updateQuantity(product.id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EADBC8] bg-[#FDF8F2] font-bold text-[#6B3F23]"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`${product.name} 수량 증가`}
                        onClick={() => updateQuantity(product.id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EADBC8] bg-[#FDF8F2] font-bold text-[#6B3F23]"
                      >
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={cartItems.length === 0}
              onClick={() => setMobileExpanded((prev) => !prev)}
              className="flex flex-col items-start text-left disabled:opacity-60"
            >
              <span className="text-xs font-semibold text-[#8C654C]">
                총 {totalCount}개{" "}
                {cartItems.length > 0 &&
                  (mobileExpanded ? "▾ 접기" : "▴ 내역 보기")}
              </span>
              <span className="text-xl font-extrabold text-[#4A2C1D] tabular-nums">
                {formatKRW(totalAmount)}
              </span>
            </button>

            <button
              type="button"
              disabled={cartItems.length === 0 || isPending}
              onClick={handleCompleteSale}
              className="min-w-[140px] rounded-xl bg-[#D97706] px-6 py-3 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:cursor-not-allowed disabled:bg-[#E5D5C3] disabled:text-[#9C7B63]"
            >
              {isPending ? "처리 중..." : "판매 완료"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
