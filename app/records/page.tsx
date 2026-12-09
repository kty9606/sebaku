import { connection } from "next/server";
import { Suspense } from "react";
import { RefreshButton } from "@/components/RefreshButton";
import { formatKRW, formatTimeKST } from "@/lib/format";
import { getSales, getTodaySummary } from "@/lib/store";

async function RecordsContent() {
  await connection();
  const [summary, sales] = await Promise.all([getTodaySummary(), getSales()]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#4A2C1D] sm:text-xl">
            판매 기록
          </h1>
          <p className="text-xs text-[#8C654C]">
            Supabase에 저장된 오늘 매출과 전체 판매 내역입니다.
          </p>
        </div>
        <RefreshButton />
      </div>

      {/* 상단 요약: 오늘 총 매출 + 상품별 판매 개수 */}
      <section
        aria-label="오늘 매출 요약"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <div className="rounded-2xl border border-[#EADBC8] bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-[#8C654C]">오늘 총 매출</p>
          <p className="mt-2 text-3xl font-extrabold text-[#B45309] tabular-nums">
            {formatKRW(summary.totalAmount)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#8C654C] tabular-nums">
            총 {summary.totalOrders}건 판매
          </p>
        </div>

        <div className="rounded-2xl border border-[#EADBC8] bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-[#8C654C]">상품별 판매 개수</p>
          {summary.productCounts.length === 0 ? (
            <p className="mt-3 text-sm text-[#9C7B63]">
              오늘 판매된 쿠키가 아직 없습니다.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {summary.productCounts.map((item) => (
                <span
                  key={`${item.emoji}-${item.name}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBC8] bg-[#FDF8F2] px-3 py-1.5 text-sm font-bold text-[#4A2C1D] tabular-nums"
                >
                  <span>{item.emoji}</span>
                  <span>{item.name}</span>
                  <span className="rounded-md bg-[#6B3F23] px-1.5 py-0.5 text-xs text-white">
                    {item.quantity}개
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 하단 판매 목록 (최신이 위) */}
      <section
        aria-label="판매 내역 목록"
        className="rounded-2xl border border-[#EADBC8] bg-white shadow-sm"
      >
        <div className="border-b border-[#EADBC8] px-5 py-3.5">
          <h2 className="text-sm font-extrabold text-[#4A2C1D]">
            상세 판매 목록 (최신순)
          </h2>
        </div>

        {sales.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9C7B63]">
            아직 판매 기록이 없습니다. <strong>판매</strong> 화면에서 첫 주문을
            완료해 보세요!
          </div>
        ) : (
          <ul className="divide-y divide-[#F5EBE0]">
            {sales.map((sale) => (
              <li key={sale.id} className="px-5 py-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded-lg bg-[#FDF8F2] px-2.5 py-1 text-xs font-bold text-[#6B3F23] tabular-nums">
                    🕒 {formatTimeKST(sale.createdAt)}
                  </span>
                  <span className="text-base font-extrabold text-[#4A2C1D] tabular-nums">
                    합계 {formatKRW(sale.totalAmount)}
                  </span>
                </div>
                <ul className="space-y-1 pl-1">
                  {sale.items.map((item, idx) => (
                    <li
                      key={`${sale.id}-${item.productId}-${idx}`}
                      className="flex items-center justify-between text-sm text-[#3D2417]"
                    >
                      <span>
                        <span className="mr-1.5">{item.emoji}</span>
                        {item.name}{" "}
                        <span className="font-bold text-[#8C654C] tabular-nums">
                          × {item.quantity}
                        </span>
                      </span>
                      <span className="font-semibold text-[#6B3F23] tabular-nums">
                        {formatKRW(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function RecordsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#8C654C]">
          판매 기록을 불러오는 중입니다...
        </div>
      }
    >
      <RecordsContent />
    </Suspense>
  );
}
