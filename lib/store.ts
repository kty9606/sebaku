import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";

export interface Product {
  id: string;
  name: string;
  price: number;
  emoji: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  emoji: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface SaleRecord {
  id: string;
  createdAt: string;
  items: SaleItem[];
  totalAmount: number;
}

export interface TodaySummary {
  totalAmount: number;
  totalOrders: number;
  productCounts: Array<{
    name: string;
    emoji: string;
    quantity: number;
  }>;
}

interface SaleRow {
  id: string;
  created_at: string;
  total_amount: number;
  sale_items: Array<{
    product_id: string;
    name: string;
    emoji: string;
    unit_price: number;
    quantity: number;
    subtotal: number;
  }> | null;
}

export async function getProducts(): Promise<Product[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, price, emoji")
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`상품 목록을 불러오지 못했습니다: ${error.message}`);
  }

  return data ?? [];
}

export async function addProduct(
  input: {
    name: string;
    price: number;
    emoji?: string;
  },
  client?: SupabaseClient,
): Promise<Product> {
  const supabase = client ?? getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      name: input.name.trim(),
      price: Math.round(input.price),
      emoji: input.emoji?.trim() || "🍪",
    })
    .select("id, name, price, emoji")
    .single();

  if (error || !data) {
    throw new Error(`상품 추가에 실패했습니다: ${error?.message ?? "unknown"}`);
  }

  return data;
}

export async function updateProduct(
  id: string,
  input: { name: string; price: number; emoji?: string },
  client?: SupabaseClient,
): Promise<Product | null> {
  const supabase = client ?? getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .update({
      name: input.name.trim(),
      price: Math.round(input.price),
      emoji: input.emoji?.trim() || "🍪",
    })
    .eq("id", id)
    .select("id, name, price, emoji")
    .maybeSingle();

  if (error) {
    throw new Error(`상품 수정에 실패했습니다: ${error.message}`);
  }

  return data;
}

export async function deleteProduct(
  id: string,
  client?: SupabaseClient,
): Promise<boolean> {
  const supabase = client ?? getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`상품 삭제에 실패했습니다: ${error.message}`);
  }

  return (data?.length ?? 0) > 0;
}

export async function getSales(): Promise<SaleRecord[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("sales")
    .select(
      "id, created_at, total_amount, sale_items(product_id, name, emoji, unit_price, quantity, subtotal)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`판매 기록을 불러오지 못했습니다: ${error.message}`);
  }

  return ((data ?? []) as SaleRow[]).map((sale) => ({
    id: sale.id,
    createdAt: sale.created_at,
    totalAmount: sale.total_amount,
    items: (sale.sale_items ?? []).map((item) => ({
      productId: item.product_id,
      name: item.name,
      emoji: item.emoji,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
  }));
}

export async function addSale(
  requestedItems: Array<{ productId: string; quantity: number }>,
): Promise<SaleRecord> {
  const validRequests = requestedItems.filter(
    (item) => item.productId && Math.floor(item.quantity) > 0,
  );
  if (validRequests.length === 0) {
    throw new Error("유효한 판매 상품이 없습니다.");
  }

  const supabase = getSupabaseClient();
  const productIds = Array.from(new Set(validRequests.map((item) => item.productId)));

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name, price, emoji")
    .in("id", productIds);

  if (productsError) {
    throw new Error(`상품 정보를 확인하지 못했습니다: ${productsError.message}`);
  }

  const productMap = new Map((products ?? []).map((p) => [p.id, p]));
  const saleItems: SaleItem[] = [];

  for (const req of validRequests) {
    const product = productMap.get(req.productId);
    const quantity = Math.floor(req.quantity);
    if (!product || quantity <= 0) continue;

    saleItems.push({
      productId: product.id,
      name: product.name,
      emoji: product.emoji,
      unitPrice: product.price,
      quantity,
      subtotal: product.price * quantity,
    });
  }

  if (saleItems.length === 0) {
    throw new Error("유효한 판매 상품이 없습니다.");
  }

  const totalAmount = saleItems.reduce((sum, item) => sum + item.subtotal, 0);

  const { data: saleRow, error: saleError } = await supabase
    .from("sales")
    .insert({ total_amount: totalAmount })
    .select("id, created_at, total_amount")
    .single();

  if (saleError || !saleRow) {
    throw new Error(`판매 저장에 실패했습니다: ${saleError?.message ?? "unknown"}`);
  }

  const { error: itemsError } = await supabase.from("sale_items").insert(
    saleItems.map((item) => ({
      sale_id: saleRow.id,
      product_id: item.productId,
      name: item.name,
      emoji: item.emoji,
      unit_price: item.unitPrice,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
  );

  if (itemsError) {
    throw new Error(`판매 상세 내역 저장에 실패했습니다: ${itemsError.message}`);
  }

  return {
    id: saleRow.id,
    createdAt: saleRow.created_at,
    totalAmount: saleRow.total_amount,
    items: saleItems,
  };
}

function getKstTodayStartIso(): string {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return new Date(`${dateKey}T00:00:00+09:00`).toISOString();
}

export async function getTodaySummary(): Promise<TodaySummary> {
  const supabase = getSupabaseClient();
  const todayStartIso = getKstTodayStartIso();

  const { data, error } = await supabase
    .from("sales")
    .select("total_amount, sale_items(name, emoji, quantity)")
    .gte("created_at", todayStartIso);

  if (error) {
    throw new Error(`오늘 매출 요약을 불러오지 못했습니다: ${error.message}`);
  }

  let totalAmount = 0;
  let totalOrders = 0;
  const countMap = new Map<
    string,
    { name: string; emoji: string; quantity: number }
  >();

  for (const sale of data ?? []) {
    totalOrders += 1;
    totalAmount += sale.total_amount;

    const items = (sale.sale_items ?? []) as Array<{
      name: string;
      emoji: string;
      quantity: number;
    }>;

    for (const item of items) {
      const key = `${item.emoji}::${item.name}`;
      const existing = countMap.get(key);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        countMap.set(key, {
          name: item.name,
          emoji: item.emoji,
          quantity: item.quantity,
        });
      }
    }
  }

  const productCounts = Array.from(countMap.values()).sort(
    (a, b) => b.quantity - a.quantity,
  );

  return {
    totalAmount,
    totalOrders,
    productCounts,
  };
}
