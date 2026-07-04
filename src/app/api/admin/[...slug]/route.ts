import { NextResponse } from "next/server";
import { backendApiBaseFromEnv } from "@/lib/backend-api-url";

export const runtime = "edge";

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
  const url = `${apiBase}${path}${q ? "?" + q : ""}`;

  const auth = request.headers.get("authorization");

  const res = await fetch(url, {
    method,
    headers: {
      Accept: "application/json",
      ...(auth ? { Authorization: auth } : {}),
      ...(method === "POST" || method === "PUT" || method === "PATCH"
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body:
      method === "POST" || method === "PUT" || method === "PATCH"
        ? await request.text()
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
