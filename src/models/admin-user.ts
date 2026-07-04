/** A user row as returned by GET /admin/users. */
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN" | string;
  avatarUrl: string | null;
  isPremium: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    wishes: number;
    assets: number;
    funds: number;
  };
}
