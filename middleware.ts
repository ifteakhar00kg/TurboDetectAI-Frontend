import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  const pathname = request.nextUrl.pathname;

  const authPages = ["/", "/signin", "/signup", "/forgot-password", "/reset-password"];
  const protectedPages = ["/dashboard"];

  const isAuthPage = authPages.includes(pathname);
  const isProtectedPage = protectedPages.some((page) =>
    pathname.startsWith(page)
  );

  if (!token && isProtectedPage) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/signin",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/dashboard/:path*",
  ],
};