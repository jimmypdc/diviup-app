import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { EmailAuthForm } from "@/components/auth/EmailAuthForm";

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="We’ll email you a one-time link. Clicking it completes setup."
    >
      <EmailAuthForm mode="signup" />
      <p className="mt-4 text-xs text-slate-600">
        Already have an account?{" "}
        <Link className="underline hover:no-underline" href="/signin">
          Sign in
        </Link>
        .
      </p>
    </AuthCard>
  );
}
