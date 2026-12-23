import {
  BackendAuthResponse,
  RefreshTokenRequestBody,
  RefreshTokenResponse,
} from "@/models/login";
import apiClient, { AxiosResponse } from "./api-client";
import { AxiosRequestConfig } from "axios";
import {
  ForgotPasswordResponse,
  VerifyPasswordResetOtpResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
} from "@/models/forgotPassword";
import {
  VerifyEmailOtpRequest,
  VerifyEmailOtpResponse,
} from "@/models/verifyEmailOtp";
import type {
  AssetCatalog,
  AssetKind,
  AssetPricePoint,
  CreateAssetPayload,
  MarketDataStatus,
  MarketRefreshSummary,
  PagedAssets,
  UpdateAssetPayload,
} from "@/models/asset";
import type {
  DashboardStatsData,
  UserGrowthResponse,
  WishesPerDayResponse,
} from "@/models/dashboardStats";

// Generic API utility functions
export const api = {
  // GET request
  get: async <T = unknown>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const response: AxiosResponse<T> = await apiClient.get(url, config);
    return response.data;
  },

  // POST request
  post: async <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const response: AxiosResponse<T> = await apiClient.post(url, data, config);
    return response.data;
  },

  // PUT request
  put: async <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const response: AxiosResponse<T> = await apiClient.put(url, data, config);
    return response.data;
  },

  // PATCH request
  patch: async <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const response: AxiosResponse<T> = await apiClient.patch(url, data, config);
    return response.data;
  },

  // DELETE request
  delete: async <T = unknown>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const response: AxiosResponse<T> = await apiClient.delete(url, config);
    return response.data;
  },
};

/** Best-effort message from API/axios errors. */
export function getApiErrorMessage(e: unknown): string {
  if (typeof e === "object" && e !== null && "response" in e) {
    const data = (e as { response?: { data?: unknown } }).response?.data;
    if (typeof data === "object" && data !== null) {
      const rec = data as Record<string, unknown>;
      const m = rec.message;
      if (typeof m === "string" && m.trim()) return m.trim();
      const err = rec.error;
      if (typeof err === "string" && err.trim()) return err.trim();
    }
  }
  if (e instanceof Error && e.message) return e.message;
  return "Request failed. Please try again.";
}

// Authentication specific API calls
export const authApi = {
  login: async (credentials: { email: string; password: string }) => {
    return api.post<BackendAuthResponse>("/admin/auth/login", credentials);
  },

  signup: async (data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: string;
  }) => {
    return api.post("/auth/signup", data);
  },

  verifyEmailOtp: async (data: VerifyEmailOtpRequest) => {
    return api.post<VerifyEmailOtpResponse>("/auth/verify-email-otp", data);
  },
  verifyPasswordResetOtp: async (data: { email: string; otp: string }) => {
    return api.post<VerifyPasswordResetOtpResponse>(
      "/auth/verify-password-reset-otp",
      data
    );
  },

  resendEmailOtp: async (data: { email: string }) => {
    return api.post("/auth/resend-email-otp", data);
  },

  logout: async () => {
    return api.post("/auth/logout");
  },

  refreshToken: async (body: RefreshTokenRequestBody) => {
    return api.post<RefreshTokenResponse>("/auth/refresh-token", body);
  },

  forgotPassword: async (email: string) => {
    return api.post<ForgotPasswordResponse>("/admin/auth/forgot-password", {
      email,
    });
  },

  resetPassword: async (data: ResetPasswordRequest) => {
    return api.post<ResetPasswordResponse>("/admin/auth/reset-password", data);
  },

  verifyPassword: async (password: string, resetTokenFromLink: string) => {
    const t = resetTokenFromLink.trim();
    return api.post<ResetPasswordResponse>("/admin/auth/reset-password", {
      token: t,
      password,
    });
  },
  addPhone: async (data: { email: string; phone: string }) => {
    return api.post("/auth/add-phone", data);
  },
  verifyPhoneNumber: async (data: { phone: string; code: string }) => {
    return api.post("/auth/verify-phone-otp", data);
  },
  resendAddPhoneOtp: async (data: { phone: string }) => {
    return api.post("/auth/resend-add-phone-otp", data);
  },
  addOrganizationMember: async (data: {
    first_name: string;
    last_name: string;
    member_email: string;
    member_id: string;
    school_id: number;
  }) => {
    return api.post("/organization-members", data);
  },
};

export type LocationCountry = { id: string; name: string; code: string };
export type LocationState = { id: string; name: string; code: string };
export type LocationCity = { id: string; name: string };

export const locationsApi = {
  getCountries: async (): Promise<LocationCountry[]> => {
    const data = await api.get<unknown>("/locations/countries");
    return Array.isArray(data) ? (data as LocationCountry[]) : [];
  },
  getStatesByCountry: async (countryId: string): Promise<LocationState[]> => {
    const data = await api.get<unknown>(
      `/locations/countries/${encodeURIComponent(countryId)}/states`
    );
    return Array.isArray(data) ? (data as LocationState[]) : [];
  },
  getCitiesByState: async (stateId: string): Promise<LocationCity[]> => {
    const data = await api.get<unknown>(
      `/locations/states/${encodeURIComponent(stateId)}/cities`
    );
    return Array.isArray(data) ? (data as LocationCity[]) : [];
  },
};

/** Admin users (→ NestJS /api/admin/users). */
export const usersApi = {
  list: async (): Promise<import("@/models/admin-user").AdminUser[]> => {
    const data = await api.get<unknown>("/admin/users");
    return Array.isArray(data)
      ? (data as import("@/models/admin-user").AdminUser[])
      : [];
  },
  listPaged: async (params: {
    page: number;
    limit: number;
  }): Promise<
    import("@/models/admin-user").PagedAdminData<
      import("@/models/admin-user").AdminUser
    >
  > => {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
    });
    return api.get(`/admin/users/paged/list?${qs.toString()}`);
  },
  detail: async (
    id: string
  ): Promise<import("@/models/admin-user").AdminUser> =>
    api.get(`/admin/users/${encodeURIComponent(id)}`),
  holdings: async (
    id: string,
    params: { page: number; limit: number }
  ): Promise<
    import("@/models/admin-user").PagedAdminData<
      import("@/models/admin-user").UserHolding
    >
  > => {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
    });
    return api.get(
      `/admin/users/${encodeURIComponent(id)}/holdings?${qs.toString()}`
    );
  },
  wishes: async (
    id: string,
    params: { page: number; limit: number }
  ): Promise<
    import("@/models/admin-user").PagedAdminData<
      import("@/models/admin-user").UserWish
    >
  > => {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
    });
    return api.get(
      `/admin/users/${encodeURIComponent(id)}/wishes?${qs.toString()}`
    );
  },
  funds: async (
    id: string,
    params: { page: number; limit: number }
  ): Promise<
    import("@/models/admin-user").PagedAdminData<
      import("@/models/admin-user").UserFund
    >
  > => {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
    });
    return api.get(
      `/admin/users/${encodeURIComponent(id)}/funds?${qs.toString()}`
    );
  },
  remove: async (id: string): Promise<{ success: boolean; id: string }> => {
    return api.delete<{ success: boolean; id: string }>(
      `/admin/users/${encodeURIComponent(id)}`
    );
  },
};

/** Admin wishes CRUD (→ NestJS /api/admin/wishes). */
export const wishesApi = {
  list: async (): Promise<import("@/models/wish").AdminWish[]> => {
    const data = await api.get<unknown>("/admin/wishes");
    return Array.isArray(data)
      ? (data as import("@/models/wish").AdminWish[])
      : [];
  },
  create: async (
    payload: import("@/models/wish").CreateWishPayload
  ): Promise<import("@/models/wish").AdminWish> => {
    return api.post<import("@/models/wish").AdminWish>(
      "/admin/wishes",
      payload
    );
  },
  update: async (
    userId: string,
    id: string,
    payload: import("@/models/wish").UpdateWishPayload
  ): Promise<import("@/models/wish").AdminWish> => {
    return api.patch<import("@/models/wish").AdminWish>(
      `/admin/wishes/${encodeURIComponent(userId)}/${encodeURIComponent(id)}`,
      payload
    );
  },
  remove: async (userId: string, id: string): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>(
      `/admin/wishes/${encodeURIComponent(userId)}/${encodeURIComponent(id)}`
    );
  },
};

/** Admin asset-catalog CRUD (→ NestJS /api/admin/assets). */
export const assetsApi = {
  list: async (): Promise<AssetCatalog[]> => {
    const data = await api.get<unknown>("/admin/assets");
    return Array.isArray(data) ? (data as AssetCatalog[]) : [];
  },
  create: async (payload: CreateAssetPayload): Promise<AssetCatalog> => {
    return api.post<AssetCatalog>("/admin/assets", payload);
  },
  update: async (
    id: string,
    payload: UpdateAssetPayload
  ): Promise<AssetCatalog> => {
    return api.patch<AssetCatalog>(
      `/admin/assets/${encodeURIComponent(id)}`,
      payload
    );
  },
  remove: async (id: string): Promise<{ success: boolean; id: string }> => {
    return api.delete<{ success: boolean; id: string }>(
      `/admin/assets/${encodeURIComponent(id)}`
    );
  },
  /** Paginated + fuzzy-searched catalog (misspellings still match). */
  listPaged: async (params: {
    page: number;
    limit: number;
    search?: string;
  }): Promise<PagedAssets> => {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
    });
    if (params.search?.trim()) qs.set("search", params.search.trim());
    return api.get<PagedAssets>(`/admin/assets?${qs.toString()}`);
  },
  /** Move an asset to a 1-based priority; the rest renumber around it. */
  setPriority: async (id: string, priority: number): Promise<AssetCatalog> => {
    return api.patch<AssetCatalog>(
      `/admin/assets/${encodeURIComponent(id)}/priority`,
      { priority }
    );
  },
};

/** Admin dashboard stats + charts (→ NestJS /api/admin/dashboard). */
/** Managed asset categories used by the asset create/edit dropdown. */
export const assetKindsApi = {
  listAll: async (): Promise<AssetKind[]> => {
    const data = await api.get<unknown>("/admin/asset-kinds?all=true");
    return Array.isArray(data) ? (data as AssetKind[]) : [];
  },
};

export const dashboardApi = {
  stats: async (): Promise<DashboardStatsData> => {
    return api.get<DashboardStatsData>("/admin/dashboard/stats");
  },
  userGrowth: async (days: number): Promise<UserGrowthResponse> => {
    return api.get<UserGrowthResponse>(
      `/admin/dashboard/user-growth?days=${days}`
    );
  },
  wishesPerDay: async (days: number): Promise<WishesPerDayResponse> => {
    return api.get<WishesPerDayResponse>(
      `/admin/dashboard/wishes-per-day?days=${days}`
    );
  },
};

/** Market-data job control + price history (→ NestJS /api/admin/market-data). */
export const marketDataApi = {
  historyAssets: (days: number) =>
    api.get<Pick<AssetCatalog, "id" | "symbol" | "nameEn" | "nameFa">[]>(
      `/admin/market-data/history-assets?days=${days}`
    ),
  /** Fetch fresh prices from BrsApi now; replaces today's history snapshot. */
  refresh: async (): Promise<MarketRefreshSummary> => {
    return api.post<MarketRefreshSummary>("/admin/market-data/refresh");
  },
  status: async (): Promise<MarketDataStatus> => {
    return api.get<MarketDataStatus>("/admin/market-data/status");
  },
  history: async (symbol: string, days: number): Promise<AssetPricePoint[]> => {
    const data = await api.get<unknown>(
      `/admin/market-data/history/${encodeURIComponent(symbol)}?days=${days}`
    );
    return Array.isArray(data) ? (data as AssetPricePoint[]) : [];
  },
};

export default api;
