"use server";

import { revalidatePath } from "next/cache";
import {
  addProduct,
  addSale,
  deleteProduct,
  updateProduct,
} from "@/lib/store";
import {
  createServerSupabaseClient,
  getAuthenticatedSeller,
} from "@/lib/supabase";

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

export async function signInSellerAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) {
    return { ok: false, error: "이메일과 비밀번호를 모두 입력해 주세요." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { ok: false, error: "이메일 또는 비밀번호가 올바르지 않습니다." };
  }

  const { data: isSeller, error: rpcError } = await supabase.rpc("is_seller");
  if (rpcError || !isSeller) {
    await supabase.auth.signOut();
    return { ok: false, error: "등록된 판매자 계정이 아닙니다." };
  }

  revalidatePath("/products");
  return { ok: true };
}

export async function signOutSellerAction(): Promise<ActionResult> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  revalidatePath("/products");
  return { ok: true };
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
  const auth = await getAuthenticatedSeller();
  if (!auth) {
    return { ok: false, error: "판매자 로그인이 필요합니다." };
  }

  const error = validateProductInput(input.name, input.price);
  if (error) return { ok: false, error };

  try {
    await addProduct(input, auth.supabase);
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
  const auth = await getAuthenticatedSeller();
  if (!auth) {
    return { ok: false, error: "판매자 로그인이 필요합니다." };
  }

  const error = validateProductInput(input.name, input.price);
  if (error) return { ok: false, error };

  try {
    const updated = await updateProduct(id, input, auth.supabase);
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
  const auth = await getAuthenticatedSeller();
  if (!auth) {
    return { ok: false, error: "판매자 로그인이 필요합니다." };
  }

  try {
    const deleted = await deleteProduct(id, auth.supabase);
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
