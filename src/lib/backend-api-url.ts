/**
 * Single source of truth for building upstream URLs from `NEXT_PUBLIC_API_URL`.
 *
 * Accepts either an API origin (`http://host:8000`) or the same with an `/api` suffix
 * (`http://host:8000/api`). Returns origin only (no trailing slash).
 *
 * All real traffic should use `backendApiBaseFromEnv()` → `${origin}/api` + route path.
 */
export const DEFAULT_BACKEND_API_ORIGIN =
  "https://wishworth-bacakend.onrender.com";

export function normalizeBackendApiOrigin(raw: string | undefined): string {
  if (!raw?.trim()) return "";
  const s = raw
    .trim()
    .replace(/^NEXT_PUBLIC_API_URL\s*=\s*/i, "")
    .replace(/^=+/, "")
    .replace(/^(https?)\/\//i, "$1://")
    .replace(/\/+$/, "");
  if (!s || s.includes("=")) return "";
  const hasProtocol = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s);
  const forParse = hasProtocol ? s : `http://${s}`;
  try {
    const u = new URL(forParse);
    if (!u.hostname || u.hostname.includes("=")) return "";
    const path = u.pathname.replace(/\/+$/, "");
    if (path === "/api") {
      u.pathname = "";
    }
    const pathOut = (u.pathname || "").replace(/\/+$/, "");
    return `${u.origin}${pathOut}`;
  } catch {
    return "";
  }
}

/** e.g. `http://localhost:8000/api` — use for `${base}/admin/...`, `${base}/auth/...` */
export function backendApiBaseFromEnv(): string {
  const o =
    normalizeBackendApiOrigin(process.env.NEXT_PUBLIC_API_URL) ||
    DEFAULT_BACKEND_API_ORIGIN;
  return o ? `${o}/api` : "";
}
