import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextauth";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const user = session?.user;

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
    </div>
  );
}
