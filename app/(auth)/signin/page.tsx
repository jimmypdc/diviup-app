import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { EmailAuthForm } from "@/components/auth/EmailAuthForm";

export default function SignInPage() {
  return (
    <AuthCard title="Sign in" subtitle="We’ll email you a magic link to sign in.">
      <EmailAuthForm mode="signin" />
      <p className="mt-4 text-xs text-slate-600">
        New here?{" "}
        <Link className="underline hover:no-underline" href="/signup">
          Create an account
        </Link>
        .
      </p>
    </AuthCard>
  );
}
