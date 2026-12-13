import { auth } from "@/app/api/auth/[...nextauth]/route";

// Force Node.js runtime because Prisma Client is used via NextAuth adapter
export const runtime = "nodejs";

// Protected routes that require authentication
const protectedRoutes = [
  "/dashboard",
  "/messages",
  "/offers",
  "/inspections",
  "/alerts",
  "/favorites",
  "/trust",
];

// Public auth routes that should never be redirected
const publicAuthRoutes = [
  "/login",
  "/register",
  "/forgot-password",
];

function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some((route) => pathname.startsWith(route));
}

function isAuthApiRoute(pathname: string): boolean {
  return pathname.startsWith("/api/auth/");
}

function isPublicAuthRoute(pathname: string): boolean {
  return publicAuthRoutes.some((route) => pathname.startsWith(route));
}

// NextAuth v5 middleware: export the auth function directly
export default auth((req) => {
  const pathname = req.nextUrl.pathname;

  // Skip NextAuth API routes entirely
  if (isAuthApiRoute(pathname)) {
    return;
  }

  // Always allow public auth routes (login, register, forgot-password, reset)
  if (isPublicAuthRoute(pathname)) {
    return;
  }

  // Check protected routes
  if (isProtectedRoute(pathname)) {
    if (!req.auth?.user) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("callbackUrl", pathname);
      return Response.redirect(url);
    }
  }
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};