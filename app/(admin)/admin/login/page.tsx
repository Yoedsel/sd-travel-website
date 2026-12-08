import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="pattern-dzong flex min-h-svh items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl sm:p-10">
        <p className="font-display text-3xl text-navy">SD Travels</p>
        <p className="text-xs tracking-[0.3em] text-orange uppercase">Content studio</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
