import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

// Routes that are completely public (no auth needed)
const PUBLIC_PREFIXES = [
  "/login",
  "/site",
  "/track",
  "/api/auth",
  "/_next",
  "/favicon",
  "/fonts",
  "/robots.txt",
  "/sitemap.xml",
];

// Client portal prefix
const PORTAL_PREFIX = "/portal";

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always allow public prefixes
  if (PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  const session = await auth();
  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = session.user.role;

  // Client users: only /portal and /help allowed
  if (role === "client_user") {
    if (!pathname.startsWith(PORTAL_PREFIX) && pathname !== "/help") {
      return NextResponse.redirect(new URL("/portal", req.url));
    }
  } else {
    // Admin users: block /portal (redirect to dashboard)
    if (pathname === PORTAL_PREFIX || pathname.startsWith(PORTAL_PREFIX + "/")) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|fonts).*)"],
};
