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

function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some((route) => pathname.startsWith(route));
}

function isAuthApiRoute(pathname: string): boolean {
  return pathname.startsWith("/api/auth/");
}

// NextAuth v5 middleware: export the auth function directly
export default auth((req) => {
  const pathname = req.nextUrl.pathname;

  // Skip NextAuth API routes entirely
  if (isAuthApiRoute(pathname)) {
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