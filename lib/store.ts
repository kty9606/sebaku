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

interface SebakuStore {
  products: Product[];
  sales: SaleRecord[];
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "sebaku-original",
    name: "세바쿠 오리지널",
    price: 3500,
    emoji: "🍪",
  },
  {
    id: "sebaku-double-choco",
    name: "세바쿠 더블초코",
    price: 4000,
    emoji: "🍫",
  },
  {
    id: "sebaku-matcha-macadamia",
    name: "세바쿠 말차마카다미아",
    price: 4200,
    emoji: "🍵",
  },
];

declare global {
  var __sebakuStore: SebakuStore | undefined;
}

function getStore(): SebakuStore {
  if (!globalThis.__sebakuStore) {
    globalThis.__sebakuStore = {
      products: INITIAL_PRODUCTS.map((p) => ({ ...p })),
      sales: [],
    };
  }
  return globalThis.__sebakuStore;
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getProducts(): Product[] {
  return getStore().products.map((p) => ({ ...p }));
}

export function addProduct(input: {
  name: string;
  price: number;
  emoji?: string;
}): Product {
  const store = getStore();
  const product: Product = {
    id: createId("prod"),
    name: input.name.trim(),
    price: Math.round(input.price),
    emoji: input.emoji?.trim() || "🍪",
  };
  store.products.push(product);
  return { ...product };
}

export function updateProduct(
  id: string,
  input: { name: string; price: number; emoji?: string },
): Product | null {
  const store = getStore();
  const target = store.products.find((p) => p.id === id);
  if (!target) return null;

  target.name = input.name.trim();
  target.price = Math.round(input.price);
  target.emoji = input.emoji?.trim() || "🍪";
  return { ...target };
}

export function deleteProduct(id: string): boolean {
  const store = getStore();
  const prevLen = store.products.length;
  store.products = store.products.filter((p) => p.id !== id);
  return store.products.length < prevLen;
}

export function getSales(): SaleRecord[] {
  return getStore().sales.map((sale) => ({
    ...sale,
    items: sale.items.map((item) => ({ ...item })),
  }));
}

export function addSale(
  requestedItems: Array<{ productId: string; quantity: number }>,
): SaleRecord {
  const store = getStore();
  const productMap = new Map(store.products.map((p) => [p.id, p]));

  const saleItems: SaleItem[] = [];
  for (const req of requestedItems) {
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
  const record: SaleRecord = {
    id: createId("sale"),
    createdAt: new Date().toISOString(),
    items: saleItems,
    totalAmount,
  };

  // Newest sale first
  store.sales.unshift(record);
  return {
    ...record,
    items: record.items.map((item) => ({ ...item })),
  };
}

function getKstDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getTodaySummary(): TodaySummary {
  const sales = getStore().sales;
  const todayKey = getKstDateKey(new Date());

  let totalAmount = 0;
  let totalOrders = 0;
  const countMap = new Map<string, { name: string; emoji: string; quantity: number }>();

  for (const sale of sales) {
    if (getKstDateKey(new Date(sale.createdAt)) !== todayKey) {
      continue;
    }
    totalOrders += 1;
    totalAmount += sale.totalAmount;

    for (const item of sale.items) {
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
