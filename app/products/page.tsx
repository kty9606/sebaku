import { connection } from "next/server";
import { Suspense } from "react";
import { ProductsClient } from "@/components/ProductsClient";
import { getProducts } from "@/lib/store";

async function ProductsContent() {
  await connection();
  const products = await getProducts();
  return <ProductsClient products={products} />;
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#8C654C]">
          상품 목록을 불러오는 중입니다...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
