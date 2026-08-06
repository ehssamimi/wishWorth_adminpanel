/** A user row as returned by GET /admin/users. */
export interface AdminUser {
  id: string;
  email: string | null;
  name: string;
  role: "USER" | "ADMIN" | string;
  avatarUrl: string | null;
  isPremium: boolean;
  isGuest: boolean;
  deviceOs: string | null;
  deviceName: string | null;
  deviceId?: string | null;
  externalAccounts?: Array<{
    provider: "GOOGLE" | "APPLE" | string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
  _count?: {
    wishes: number;
    assets: number;
    funds: number;
  };
}

export interface PagedAdminData<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserHolding {
  id: string;
  userId: string;
  symbol: string;
  subtitle: string;
  valueUsd: number;
  quantity?: number | null;
  fundingEnabled: boolean;
  catalog?: {
    id: string;
    symbol: string;
    nameEn: string;
    priceUsd: number;
    priceToman: number;
    priceTry: number;
  } | null;
}

export interface UserWish {
  id: string;
  userId: string;
  title: string;
  category: string;
  price: number;
  saved: number;
  imageUrl: string;
  sourceUrl?: string | null;
  urls?: string[];
  wishFunds: Array<{ fundId: string }>;
}

export interface UserFund {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  fundAssets: Array<{ assetSymbol: string; percentage: number }>;
  wishFunds: Array<{ wishId: string }>;
  totalWorth: {
    usd: number;
    toman: number;
    try: number;
    asOf: string | null;
  };
}
