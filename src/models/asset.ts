/** A row in the global asset catalog (managed in the admin panel). */
export interface AssetCatalog {
  id: string;
  symbol: string;
  kind: "crypto" | "fiat" | "gold" | string;
  assetKindId: string | null;
  assetKind?: AssetKind | null;
  unitPrice: number;
  nameEn: string;
  nameFa: string;
  nameTr: string;
  nameAr: string;
  iconUrl: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Normalized prices refreshed by the backend market-data job.
  priceUsd: number;
  priceToman: number;
  priceTry: number;
  changePercent: number;
  lastPricedAt: string | null;
  priceSource: "gold" | "currency" | "crypto" | null;
  brsId: number | null;
}

/** A managed asset category from Base Data. */
export interface AssetKind {
  id: string;
  name: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Payload for creating a catalog asset. */
export interface CreateAssetPayload {
  symbol: string;
  kind: string;
  assetKindId: string;
  unitPrice?: number;
  nameEn: string;
  nameFa: string;
  nameTr: string;
  nameAr: string;
  iconUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

/** Payload for updating a catalog asset (all optional). */
export type UpdateAssetPayload = Partial<CreateAssetPayload>;

/** One point of an asset's daily price history. */
export interface AssetPricePoint {
  symbol: string;
  priceUsd: number;
  priceToman: number;
  priceTry: number;
  changePercent: number;
  sourceTime: string | null;
  snapshotDate: string;
  createdAt: string;
}

/** Result of a manual market-data refresh. */
export interface MarketRefreshSummary {
  updated: number;
  created: number;
  historyRows: number;
  usdToman: number;
  tryToman: number;
  ranAt: string;
}

/** Last-run info for the market-data job. */
export interface MarketDataStatus {
  lastRunAt: string | null;
  assetsPriced: number;
}

/** Paginated catalog envelope from GET /admin/assets?page=... */
export interface PagedAssets {
  items: AssetCatalog[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
