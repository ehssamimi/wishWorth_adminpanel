"use client";

import { useQuery } from "@tanstack/react-query";

import { AssetPriceHistory } from "@/components/asset-price-history";
import { assetsApi } from "@/lib/api";

/** Standalone price-history page (sidebar: Assets → Price History). */
export default function PriceHistoryPage() {
  const { data: assets = [], isLoading } = useQuery({
    queryKey: ["admin", "assets"],
    queryFn: assetsApi.list,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="admin-page-title">Price History</h1>
        <p className="text-sm text-muted-foreground">
          Daily price snapshots recorded by the market-data job — pick an asset
          to chart it in USD, Toman or Lira.
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
          Loading assets…
        </div>
      ) : (
        <AssetPriceHistory assets={assets} />
      )}
    </div>
  );
}
