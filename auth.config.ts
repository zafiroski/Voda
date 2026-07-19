// Edge-safe Auth.js config (no Prisma / bcrypt imports) — shared by middleware
// and the full Node config in auth.ts.
import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/domain";

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [], // real providers are added in auth.ts (Node runtime)
  callbacks: {
    jwt: ({ token, user }) => {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: Role }).role;
      }
      return token;
    },
    session: ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
    authorized: ({ auth, request: { nextUrl } }) => {
      const isLoggedIn = !!auth?.user;
      const path = nextUrl.pathname;

      // Public routes (no auth): the landing map lives at "/".
      if (path === "/") return true;

      if (path === "/login") {
        if (isLoggedIn) return Response.redirect(new URL("/dashboard", nextUrl));
        return true;
      }

      if (!isLoggedIn) return false; // -> redirected to /login

      if (path.startsWith("/admin")) {
        const role = (auth!.user as { role?: Role }).role;
        if (role !== "ADMIN") {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
      }

      return true;
    },
  },
} satisfies NextAuthConfig;

export default authConfig;
