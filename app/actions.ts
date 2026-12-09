"use server";

import { revalidatePath } from "next/cache";
import {
  addProduct,
  addSale,
  deleteProduct,
  updateProduct,
} from "@/lib/store";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

function validateProductInput(name: string, price: number): string | null {
  if (!name.trim()) {
    return "상품 이름을 입력해 주세요.";
  }
  if (!Number.isFinite(price) || price <= 0) {
    return "가격은 1원 이상의 숫자로 입력해 주세요.";
  }
  return null;
}

export async function completeSaleAction(
  items: Array<{ productId: string; quantity: number }>,
): Promise<ActionResult> {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: "담긴 상품이 없습니다." };
  }

  try {
    await addSale(items);
    revalidatePath("/");
    revalidatePath("/records");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "판매 처리에 실패했습니다.",
    };
  }
}

export async function createProductAction(input: {
  name: string;
  price: number;
  emoji?: string;
}): Promise<ActionResult> {
  const error = validateProductInput(input.name, input.price);
  if (error) return { ok: false, error };

  try {
    await addProduct(input);
    revalidatePath("/");
    revalidatePath("/products");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "상품 추가에 실패했습니다.",
    };
  }
}

export async function updateProductAction(
  id: string,
  input: { name: string; price: number; emoji?: string },
): Promise<ActionResult> {
  const error = validateProductInput(input.name, input.price);
  if (error) return { ok: false, error };

  try {
    const updated = await updateProduct(id, input);
    if (!updated) {
      return { ok: false, error: "수정할 상품을 찾을 수 없습니다." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "상품 수정에 실패했습니다.",
    };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    const deleted = await deleteProduct(id);
    if (!deleted) {
      return { ok: false, error: "삭제할 상품을 찾을 수 없습니다." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "상품 삭제에 실패했습니다.",
    };
  }
}
