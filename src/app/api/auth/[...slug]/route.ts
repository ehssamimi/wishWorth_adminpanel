import { NextResponse } from "next/server";
import { backendApiBaseFromEnv } from "@/lib/backend-api-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toReachable(url: string): string {
  return url.replace("://localhost", "://127.0.0.1");
}

/**
 * Proxy for auth requests → NestJS `${NEXT_PUBLIC_API_URL}/api/auth/*`.
 * (Admin login now uses /admin/auth via the admin proxy; kept for compatibility.)
 */
async function handler(request: Request, slug: string[], method: string) {
  const apiBase = backendApiBaseFromEnv();
  if (!apiBase) {
    return NextResponse.json(
      { success: false, message: "NEXT_PUBLIC_API_URL is not set" },
      { status: 500 }
    );
  }

  const path = `/auth/${slug.join("/")}`;
  const qs = new URLSearchParams(new URL(request.url).searchParams);
  qs.delete("slug");
  const q = qs.toString();
  const url = toReachable(`${apiBase}${path}${q ? "?" + q : ""}`);

  const auth = request.headers.get("authorization");
  const hasBody = method === "POST" || method === "PUT" || method === "PATCH";

  try {
    const res = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(auth ? { Authorization: auth } : {}),
        ...(hasBody ? { "Content-Type": "application/json" } : {}),
      },
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
    });

    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: `Could not reach the API at ${apiBase}. Is the backend running?`,
      },
      { status: 502 }
    );
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  return handler(request, (await params).slug, "GET");
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  return handler(request, (await params).slug, "POST");
}
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  return handler(request, (await params).slug, "PUT");
}
