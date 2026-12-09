import { connection } from "next/server";
import { Suspense } from "react";
import { PosClient } from "@/components/PosClient";
import { getProducts } from "@/lib/store";

async function PosContent() {
  await connection();
  const products = await getProducts();
  return <PosClient products={products} />;
}

export default function PosPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#8C654C]">
          쿠키 메뉴를 불러오는 중입니다...
        </div>
      }
    >
      <PosContent />
    </Suspense>
  );
}
