import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { CopyButton } from "@/components/ui/copy-button";
import { generateInviteCodeAction } from "./actions";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const user = session?.user;
  const familyId = (session as any)?.familyId as string | undefined;

  // Load current family (active) — name + invite code
  const fam = familyId
    ? await prisma.family.findUnique({
        where: { id: familyId },
        select: { id: true, name: true, inviteCode: true },
      })
    : null;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">My Profile</h1>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-slate-500">Name</dt>
            <dd className="text-sm font-medium">{user?.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Email</dt>
            <dd className="text-sm font-medium">{user?.email}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-slate-500">User ID</dt>
            <dd className="text-xs text-slate-600">{user?.id}</dd>
          </div>
        </dl>
      </div>

      {/* Family card with invite code controls */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-4">
          <div className="text-base font-semibold">Family</div>
          <div className="text-sm text-slate-600">{fam?.name || "—"}</div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
          <div>
            <div className="text-sm text-slate-500">Invite code</div>
            <div className="mt-1 flex items-center gap-2">
              <code className="rounded bg-slate-50 px-2 py-1 text-sm">
                {fam?.inviteCode ?? "—"}
              </code>
              {fam?.inviteCode ? <CopyButton value={fam.inviteCode} /> : null}
            </div>
          </div>

          <form action={generateInviteCodeAction} className="mt-2 sm:mt-0">
            <button
              type="submit"
              className="rounded-xl border px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              {fam?.inviteCode ? "Regenerate" : "Generate"}
            </button>
          </form>

          {fam?.inviteCode ? (
            <div className="text-xs text-slate-500 sm:justify-self-end">
              Share this code during signup to let your co-parent join.
            </div>
          ) : (
            <div className="text-xs text-slate-500 sm:justify-self-end">
              Create a code to invite your co-parent.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
