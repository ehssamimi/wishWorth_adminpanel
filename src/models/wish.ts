/** A fund link on a wish (from GET /admin/wishes). */
export interface WishFundLink {
  fundId: string;
  wishId: string;
}

/** A wish row as returned by GET /admin/wishes. */
export interface AdminWish {
  userId: string;
  id: string;
  title: string;
  category: string;
  price: number;
  saved: number;
  imageUrl: string;
  urls: string[];
  opTimestamp: string;
  wishFunds?: WishFundLink[];
  user?: { id: string; name: string; email: string };
}

/** Payload for creating a wish. */
export interface CreateWishPayload {
  userId: string;
  title: string;
  category: string;
  price: number;
  saved?: number;
  imageUrl?: string;
  urls?: string[];
  fundIds?: string[];
}

/** Payload for updating a wish (all optional). */
export type UpdateWishPayload = Partial<Omit<CreateWishPayload, "userId">>;
