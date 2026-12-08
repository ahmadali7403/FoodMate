import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = (
  process.env.API_BASE ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "https://foodmate.pk/fooddashboard/Panda_API/API"
).replace(/\/+$/, "");

if (process.env.NODE_ENV === "development" && !process.env.API_BASE) {
  console.warn("[FoodMate] API_BASE is not set in environment; falling back to default API_BASE.");
}

const COOKIE_NAME = "fm_token";

async function forwardRequest(request, context) {
  const { path } = await context.params;
  const targetPath = path.join("/");
  const search = request.nextUrl.search || "";
  const targetUrl = `${API_BASE}/${targetPath}${search}`;

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get("fm_token")?.value;
  const incomingAuth = request.headers.get("authorization");
  const authHeader =
    incomingAuth || (cookieToken ? `Bearer ${cookieToken}` : undefined);

  const headers = { Accept: "application/json" };
  if (authHeader) {
    headers["Authorization"] = authHeader;
  }

  const contentType = request.headers.get("content-type");
  let body;
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (contentType?.includes("multipart/form-data")) {
      body = await request.formData();
    } else {
      headers["Content-Type"] = contentType || "application/json";
      body = await request.text();
    }
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });

    const text = await upstream.text();
    const contentTypeOut =
      upstream.headers.get("content-type") || "application/json";

    // For signin.php / verify_otp.php, store token in httpOnly cookie server-side
    // and strip raw token before returning JSON to client JS.
    if (
      upstream.ok &&
      (targetPath === "signin.php" || targetPath === "verify_otp.php")
    ) {
      try {
        const parsed = JSON.parse(text);
        const token = parsed?.user?.token || parsed?.token;
        if (token && parsed?.user?.role === "customer") {
          if (parsed.user && "token" in parsed.user) {
            delete parsed.user.token;
          }
          if ("token" in parsed) {
            delete parsed.token;
          }
          parsed.user.has_token = true;
          const isHttps =
            request.headers.get("x-forwarded-proto") === "https" ||
            request.nextUrl?.protocol === "https:";
          const res = NextResponse.json(parsed, { status: upstream.status });
          res.cookies.set({
            name: COOKIE_NAME,
            value: token,
            httpOnly: true,
            sameSite: "lax",
            secure: isHttps,
            path: "/",
            maxAge: 60 * 60 * 24 * 30,
          });
          return res;
        }
      } catch {
        // Fall through to raw response
      }
    }

    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": contentTypeOut,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: "upstream_unreachable",
        message: err?.message || "Unable to reach FoodMate API server.",
      },
      { status: 502 }
    );
  }
}

export async function GET(req, ctx) {
  return forwardRequest(req, ctx);
}

export async function POST(req, ctx) {
  return forwardRequest(req, ctx);
}

export async function PUT(req, ctx) {
  return forwardRequest(req, ctx);
}

export async function DELETE(req, ctx) {
  return forwardRequest(req, ctx);
}
