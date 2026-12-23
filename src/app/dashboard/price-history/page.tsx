import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AssetPriceHistory } from "@/components/asset-price-history";

/** Standalone price-history page (sidebar: Assets → Price History). */
export default async function PriceHistoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const symbol = typeof params.symbol === "string" ? params.symbol.trim() : "";
  const listParams = new URLSearchParams();
  for (const key of ["page", "limit", "search"]) {
    const value = params[key];
    if (typeof value === "string") listParams.set(key, value);
  }
  const listQuery = listParams.toString();

  return (
    <div className="flex flex-col gap-6">
      {symbol && (
        <Link
          href={`/dashboard/assets${listQuery ? `?${listQuery}` : ""}`}
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to Assets
        </Link>
      )}
      <div className="flex flex-col gap-1">
        <h1 className="admin-page-title">Price History</h1>
        <p className="text-sm text-muted-foreground">
          Daily price snapshots recorded by the market-data job — pick an asset
          to chart it in USD, Toman or Lira.
        </p>
      </div>

      <AssetPriceHistory key={symbol} initialSymbol={symbol} />
    </div>
  );
}
