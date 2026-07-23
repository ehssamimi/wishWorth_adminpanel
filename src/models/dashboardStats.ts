/** Summary cards on `/dashboard` from `GET /api/admin/dashboard/stats`. */
export interface DashboardStatsData {
  totalUsers: number;
  totalWishes: number;
  totalSubscriptionUsers: number;
  totalFunds: number;
}

/** One point of `GET /api/admin/dashboard/user-growth?days=`. */
export interface UserGrowthPoint {
  date: string;
  newUsers: number;
  totalUsers: number;
}

export interface UserGrowthResponse {
  days: number;
  points: UserGrowthPoint[];
}

/** One point of `GET /api/admin/dashboard/wishes-per-day?days=`. */
export interface WishesPerDayPoint {
  date: string;
  count: number;
}

export interface WishesPerDayResponse {
  days: number;
  points: WishesPerDayPoint[];
}
