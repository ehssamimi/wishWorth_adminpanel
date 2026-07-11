/** A row in the global asset catalog (managed in the admin panel). */
export interface AssetCatalog {
  id: string;
  symbol: string;
  kind: "crypto" | "fiat" | string;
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
}

/** Payload for creating a catalog asset. */
export interface CreateAssetPayload {
  symbol: string;
  kind: string;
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
