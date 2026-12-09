import { connection } from "next/server";
import { Suspense } from "react";
import { ProductsClient } from "@/components/ProductsClient";
import { SellerLoginForm } from "@/components/SellerLoginForm";
import { getProducts } from "@/lib/store";
import { getAuthenticatedSeller } from "@/lib/supabase";

async function ProductsContent() {
  await connection();
  const auth = await getAuthenticatedSeller();

  if (!auth) {
    return <SellerLoginForm />;
  }

  const products = await getProducts();
  return <ProductsClient products={products} sellerEmail={auth.seller.email} />;
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#8C654C]">
          판매자 인증 상태를 확인하는 중입니다...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
