// Route protection via the Auth.js `authorized` callback (see auth.config.ts).
// Next.js 16 "proxy" convention (formerly "middleware"). Uses the edge-safe
// config only (no Prisma). API routes self-guard instead, so they are excluded
// from the matcher and can return proper JSON 401/403s.
import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp)$).*)",
  ],
};
