import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.INTERNAL_API_URL || "http://127.0.0.1:8015";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Accept",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  try {
    const upstream = await fetch(`${BACKEND_BASE}/api/mcp`, {
      method: "GET",
      cache: "no-store",
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") || "application/json",
        ...CORS_HEADERS,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "MCP backend unavailable",
        detail: err instanceof Error ? err.message : "Connection error",
      },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const bodyText = await req.text();
    const upstream = await fetch(`${BACKEND_BASE}/api/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: bodyText,
      cache: "no-store",
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") || "application/json",
        ...CORS_HEADERS,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32603,
          message:
            err instanceof Error ? err.message : "MCP proxy internal error",
        },
      },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}
