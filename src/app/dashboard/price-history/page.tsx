"use client";

import { AssetPriceHistory } from "@/components/asset-price-history";

/** Standalone price-history page (sidebar: Assets → Price History). */
export default function PriceHistoryPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="admin-page-title">Price History</h1>
        <p className="text-sm text-muted-foreground">
          Daily price snapshots recorded by the market-data job — pick an asset
          to chart it in USD, Toman or Lira.
        </p>
      </div>

      <AssetPriceHistory />
    </div>
  );
}
