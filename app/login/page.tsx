import Link from "next/link";
import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Sign in · Voda" };

const LoginPage = () => (
  <div className="flex min-h-screen items-center justify-center px-4">
    <div className="w-full max-w-sm">
      <div className="mb-6 text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="text-3xl">💧</span>
          <span className="text-2xl font-bold text-sky-700">Voda</span>
        </Link>
        <p className="mt-2 text-sm text-slate-500">Laboratory staff sign in</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <LoginForm />
      </div>

      <p className="mt-4 text-center text-sm text-slate-500">
        <Link href="/" className="text-sky-600 hover:underline">
          ← Back to the public map
        </Link>
      </p>
    </div>
  </div>
);

export default LoginPage;
