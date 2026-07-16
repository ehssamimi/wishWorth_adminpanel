import { NextResponse } from "next/server";
import { backendApiBaseFromEnv } from "@/lib/backend-api-url";

// Node runtime (not edge): reliable server-to-server fetch to a local backend.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Node/undici resolves "localhost" to IPv6 (::1) first; if the backend only
 * listens on IPv4 the fetch throws "fetch failed". Force IPv4 to avoid it.
 */
function toReachable(url: string): string {
  return url.replace("://localhost", "://127.0.0.1");
}

async function handler(request: Request, slug: string[], method: string) {
  const apiBase = backendApiBaseFromEnv();
  if (!apiBase) {
    return NextResponse.json(
      { success: false, message: "NEXT_PUBLIC_API_URL is not set" },
      { status: 500 }
    );
  }

  const path = `/admin/${slug.join("/")}`;
  const qs = new URLSearchParams(new URL(request.url).searchParams);
  qs.delete("slug");
  const q = qs.toString();
  const url = toReachable(`${apiBase}${path}${q ? "?" + q : ""}`);

  const auth = request.headers.get("authorization");
  const hasBody = method === "POST" || method === "PUT" || method === "PATCH";
  // Pass multipart bodies (file uploads) through as raw bytes with their
  // original Content-Type (the boundary must be preserved); everything else
  // keeps the JSON behavior.
  const contentType = request.headers.get("content-type") ?? "";
  const isMultipart = contentType.startsWith("multipart/form-data");

  try {
    const res = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(auth ? { Authorization: auth } : {}),
        ...(hasBody
          ? { "Content-Type": isMultipart ? contentType : "application/json" }
          : {}),
      },
      body: hasBody
        ? isMultipart
          ? Buffer.from(await request.arrayBuffer())
          : await request.text()
        : undefined,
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
    // Never leak a raw 500 HTML page — return clean JSON the client can show.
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
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  return handler(request, (await params).slug, "PATCH");
}
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  return handler(request, (await params).slug, "DELETE");
}
