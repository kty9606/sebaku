"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createProductAction,
  deleteProductAction,
  signOutSellerAction,
  updateProductAction,
} from "@/app/actions";
import { formatKRW } from "@/lib/format";
import type { Product } from "@/lib/store";

const EMOJI_PRESETS = ["🍪", "🍫", "🍵", "🧈", "🍓", "🥜", "🍋", "🥨"];

interface ProductsClientProps {
  products: Product[];
  sellerEmail: string;
}

export function ProductsClient({ products, sellerEmail }: ProductsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newEmoji, setNewEmoji] = useState("🍪");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editEmoji, setEditEmoji] = useState("🍪");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await createProductAction({
        name: newName,
        price: Number(newPrice),
        emoji: newEmoji,
      });

      if (result.ok) {
        setNewName("");
        setNewPrice("");
        setNewEmoji("🍪");
        setFeedback({ type: "success", message: "새 상품이 추가되었습니다." });
        router.refresh();
      } else {
        setFeedback({
          type: "error",
          message: result.error ?? "상품 추가에 실패했습니다.",
        });
      }
    });
  }

  function startEdit(product: Product) {
    setFeedback(null);
    setEditingId(product.id);
    setEditName(product.name);
    setEditPrice(String(product.price));
    setEditEmoji(product.emoji);
  }

  function handleUpdate(id: string) {
    setFeedback(null);

    startTransition(async () => {
      const result = await updateProductAction(id, {
        name: editName,
        price: Number(editPrice),
        emoji: editEmoji,
      });

      if (result.ok) {
        setEditingId(null);
        setFeedback({ type: "success", message: "상품이 수정되었습니다." });
        router.refresh();
      } else {
        setFeedback({
          type: "error",
          message: result.error ?? "상품 수정에 실패했습니다.",
        });
      }
    });
  }

  function handleDelete(product: Product) {
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteProductAction(product.id);
      if (result.ok) {
        if (editingId === product.id) setEditingId(null);
        setFeedback({
          type: "success",
          message: `'${product.name}' 상품이 삭제되었습니다.`,
        });
        router.refresh();
      } else {
        setFeedback({
          type: "error",
          message: result.error ?? "상품 삭제에 실패했습니다.",
        });
      }
    });
  }

  function handleSignOut() {
    startTransition(async () => {
      await signOutSellerAction();
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#4A2C1D] sm:text-xl">
            상품 관리
          </h1>
          <p className="text-xs text-[#8C654C]">
            쿠키 메뉴를 추가, 수정, 삭제하면 판매 화면에 바로 반영됩니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-[#EADBC8] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B3F23]">
            🔐 {sellerEmail}
          </span>
          <button
            type="button"
            disabled={isPending}
            onClick={handleSignOut}
            className="rounded-xl border border-[#EADBC8] bg-white px-3 py-1.5 text-xs font-bold text-[#6B3F23] shadow-sm transition-colors hover:bg-[#F5E9DA] disabled:opacity-60"
          >
            로그아웃
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold ${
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
            className="ml-3 text-xs underline"
          >
            닫기
          </button>
        </div>
      )}

      {/* 상품 추가 폼 */}
      <section className="rounded-2xl border border-[#EADBC8] bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold text-[#4A2C1D]">
          ➕ 새 상품 추가
        </h2>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-name"
                className="mb-1 block text-xs font-bold text-[#6B3F23]"
              >
                상품 이름
              </label>
              <input
                id="new-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="예: 세바쿠 솔티드 카라멜"
                className="w-full rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3.5 py-2.5 text-sm text-[#3D2417] outline-none focus:border-[#D97706] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="new-price"
                className="mb-1 block text-xs font-bold text-[#6B3F23]"
              >
                가격 (원)
              </label>
              <input
                id="new-price"
                type="number"
                required
                min={1}
                step={1}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="예: 3800"
                className="w-full rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3.5 py-2.5 text-sm text-[#3D2417] tabular-nums outline-none focus:border-[#D97706] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#6B3F23]">
              이모지 선택 (기본: 🍪)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {EMOJI_PRESETS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setNewEmoji(emoji)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xl transition-all ${
                    newEmoji === emoji
                      ? "border-[#D97706] bg-[#FEF3C7] ring-2 ring-[#FDE68A]"
                      : "border-[#EADBC8] bg-[#FDF8F2] hover:bg-[#F5E9DA]"
                  }`}
                >
                  {emoji}
                </button>
              ))}
              <input
                type="text"
                aria-label="직접 이모지 입력"
                value={newEmoji}
                onChange={(e) => setNewEmoji(e.target.value)}
                maxLength={4}
                className="h-10 w-16 rounded-xl border border-[#EADBC8] bg-[#FDF8F2] text-center text-lg outline-none focus:border-[#D97706]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-[#D97706] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:opacity-60 sm:w-auto"
          >
            {isPending ? "저장 중..." : "상품 추가하기"}
          </button>
        </form>
      </section>

      {/* 등록된 상품 목록 */}
      <section className="rounded-2xl border border-[#EADBC8] bg-white shadow-sm">
        <div className="border-b border-[#EADBC8] px-5 py-3.5">
          <h2 className="text-sm font-extrabold text-[#4A2C1D]">
            등록된 상품 ({products.length}개)
          </h2>
        </div>

        {products.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9C7B63]">
            등록된 상품이 없습니다. 위에서 새 상품을 추가해 주세요.
          </div>
        ) : (
          <ul className="divide-y divide-[#F5EBE0]">
            {products.map((product) => {
              const isEditing = editingId === product.id;

              return (
                <li key={product.id} className="px-5 py-4">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[80px_1fr_140px]">
                        <input
                          type="text"
                          aria-label="수정 이모지"
                          value={editEmoji}
                          onChange={(e) => setEditEmoji(e.target.value)}
                          maxLength={4}
                          className="rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3 py-2 text-center text-lg outline-none focus:border-[#D97706]"
                        />
                        <input
                          type="text"
                          aria-label="수정 상품명"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3 py-2 text-sm font-semibold outline-none focus:border-[#D97706]"
                        />
                        <input
                          type="number"
                          aria-label="수정 가격"
                          min={1}
                          step={1}
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3 py-2 text-sm font-semibold tabular-nums outline-none focus:border-[#D97706]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {EMOJI_PRESETS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setEditEmoji(emoji)}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base ${
                              editEmoji === emoji
                                ? "border-[#D97706] bg-[#FEF3C7]"
                                : "border-[#EADBC8] bg-[#FDF8F2]"
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleUpdate(product.id)}
                          className="rounded-xl bg-[#6B3F23] px-4 py-2 text-xs font-bold text-white hover:bg-[#4A2C1D]"
                        >
                          저장
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-xl border border-[#EADBC8] px-4 py-2 text-xs font-bold text-[#6B3F23] hover:bg-[#FDF8F2]"
                        >
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FDF8F2] text-2xl">
                          {product.emoji}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#3D2417] sm:text-base">
                            {product.name}
                          </p>
                          <p className="text-sm font-extrabold text-[#B45309] tabular-nums">
                            {formatKRW(product.price)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => startEdit(product)}
                          className="rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3 py-2 text-xs font-bold text-[#6B3F23] hover:bg-[#F5E9DA]"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(product)}
                          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-bold text-[#B91C1C] hover:bg-[#FEE2E2]"
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
