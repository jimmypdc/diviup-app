"use client";

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const SignupSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1, "Please enter your name").max(120),
  familyName: z.string().max(120).optional(),
  inviteCode: z.string().max(64).optional(),
  agree: z.literal(true, { errorMap: () => ({ message: "You must accept the Terms & Privacy." }) }),
});

type FormValues = z.infer<typeof SignupSchema>;

export default function SignUpPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(SignupSchema),
  });

  async function onSubmit(values: FormValues) {
    setLoading(true);
    try {
      const qp = new URLSearchParams();
      qp.set("prefName", values.name);
      if (values.familyName) qp.set("familyName", values.familyName);
      if (values.inviteCode) qp.set("inviteCode", values.inviteCode);
      const callbackUrl = `/dashboard?${qp.toString()}`;

      await signIn("email", { email: values.email, redirect: true, callbackUrl });
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="We’ll email you a one-time link. Clicking it finishes setup."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="name">Your name</Label>
          <Input id="name" placeholder="Alex Parent" {...register("name")} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@email.com" {...register("email")} />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <Label htmlFor="familyName">Family name (optional)</Label>
          <Input id="familyName" placeholder="e.g., Alex & Jordan Family" {...register("familyName")} />
          {errors.familyName && <p className="mt-1 text-xs text-red-600">{errors.familyName.message}</p>}
        </div>

        <div>
          <Label htmlFor="inviteCode">Invite code (optional)</Label>
          <Input id="inviteCode" placeholder="Paste invite code" {...register("inviteCode")} />
          {errors.inviteCode && <p className="mt-1 text-xs text-red-600">{errors.inviteCode.message}</p>}
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" {...register("agree")} />
          <span>
            I agree to the{" "}
            <Link className="underline hover:no-underline" href="/terms" target="_blank">Terms</Link>{" "}
            and{" "}
            <Link className="underline hover:no-underline" href="/privacy" target="_blank">Privacy Policy</Link>.
          </span>
        </label>
        {errors.agree && <p className="mt-1 text-xs text-red-600">{errors.agree.message}</p>}

        <Button disabled={loading} className="w-full" type="submit">
          {loading ? "Sending..." : "Create account"}
        </Button>

        {sent && (
          <p className="text-xs text-slate-600">
            Check your inbox for the link. In dev, open Mailhog at http://localhost:8025.
          </p>
        )}

        <p className="mt-2 text-xs text-slate-600">
          Already have an account?{" "}
          <Link className="underline hover:no-underline" href="/signin">Sign in</Link>.
        </p>
      </form>
    </AuthCard>
  );
}
