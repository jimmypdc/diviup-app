// app/dashboard/page.tsx
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

export default async function DashboardHome({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return <div className="p-6">Please sign in.</div>;

  const userId = session.user.id;
  const familyId = (session as any).familyId as string | undefined;

  if (!familyId) {
    return (
      <div className="p-6 space-y-4">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-slate-600">
          No family found for your account yet. Try signing out and back in to trigger bootstrap.
        </p>
      </div>
    );
  }

  // --- Apply preferred profile & family name once (idempotent) ---
  const prefName =
    typeof searchParams?.prefName === "string" ? searchParams.prefName.trim() : "";
  const famName =
    typeof searchParams?.familyName === "string" ? searchParams.familyName.trim() : "";

  if (prefName || famName) {
    // Update user name if not set or different
    if (prefName) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true },
      });
      if (!user?.name || user.name !== prefName) {
        await prisma.user.update({ where: { id: userId }, data: { name: prefName } });
      }
    }

    if (famName) {
      // Only set family name if user is the sole member or current name looks generic.
      const fam = await prisma.family.findUnique({
        where: { id: familyId },
        include: { members: true },
      });
      if (fam) {
        const generic = /Family\s*\(/i.test(fam.name) || /^Family$/i.test(fam.name);
        if (fam.members.length <= 1 || generic) {
          await prisma.family.update({ where: { id: familyId }, data: { name: famName } });
        }
      }
    }
    // We don't redirect—leaving query params is harmless.
  }

  // --- Overview data ---
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [upcomingEvents, recentExpenses, myOwedAllocations, recentThreads] =
    await Promise.all([
      prisma.calendarEvent.findMany({
        where: { familyId, startAt: { gte: now, lte: weekFromNow } },
        orderBy: { startAt: "asc" },
        take: 5,
      }),
      prisma.expense.findMany({
        where: { familyId },
        orderBy: { createdAt: "desc" },
        include: { allocations: true, payer: true },
        take: 5,
      }),
      prisma.allocation.aggregate({
        _sum: { amount: true },
        where: { userId, status: { in: ["owed"] }, expense: { familyId } },
      }),
      prisma.messageThread.findMany({
        where: { familyId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
            include: { author: true },
          },
        },
      }),
    ]);

  // Sum allocations owed to me = allocations of other users on expenses I paid (status: owed)
  const owedToMeAgg = await prisma.allocation.aggregate({
    _sum: { amount: true },
    where: {
      status: { in: ["owed"] },
      userId: { not: userId },
      expense: { familyId, payerId: userId },
    },
  });

  const myOwe = Number(myOwedAllocations._sum.amount ?? 0);
  const theyOwe = Number(owedToMeAgg._sum.amount ?? 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-slate-600 text-sm">
          Here’s what’s coming up and where balances stand for your family.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Upcoming (7 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{upcomingEvents.length}</div>
            <div className="mt-2 text-xs text-slate-500">Calendar events</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">You owe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">${myOwe.toFixed(2)}</div>
            <div className="mt-2 text-xs text-slate-500">Open allocations</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Owed to you</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">${theyOwe.toFixed(2)}</div>
            <div className="mt-2 text-xs text-slate-500">Open allocations from others</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recent expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{recentExpenses.length}</div>
            <div className="mt-2 text-xs text-slate-500">Last 5 submitted</div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming events */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Upcoming events</CardTitle>
            <Link className="text-sm underline hover:no-underline" href="/dashboard/calendar">
              Open calendar
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingEvents.length === 0 && (
              <p className="text-sm text-slate-600">No events in the next 7 days.</p>
            )}
            {upcomingEvents.map((e) => (
              <div key={e.id} className="flex items-start justify-between rounded-xl border p-3">
                <div>
                  <div className="text-sm font-medium">{e.title}</div>
                  <div className="text-xs text-slate-600">
                    {format(e.startAt, "EEE, MMM d — p")} to {format(e.endAt, "p")}
                    {e.location ? ` · ${e.location}` : ""}
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide">
                  {e.type}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Recent activity</CardTitle>
            <div className="flex gap-4 text-sm">
              <Link className="underline hover:no-underline" href="/dashboard/expenses">
                Expenses
              </Link>
              <Link className="underline hover:no-underline" href="/dashboard/messages">
                Messages
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Expenses
              </div>
              {recentExpenses.length === 0 && (
                <p className="text-sm text-slate-600">No recent expenses.</p>
              )}
              <ul className="space-y-2">
                {recentExpenses.map((ex) => (
                  <li
                    key={ex.id}
                    className="flex items-center justify-between rounded-xl border p-3"
                  >
                    <div>
                      <div className="text-sm font-medium">
                        {ex.category} · ${Number(ex.amount).toFixed(2)}
                      </div>
                      <div className="text-xs text-slate-600">
                        {format(ex.date, "MMM d, yyyy")} · by {ex.payer?.name || ex.payerId}
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide">
                      {ex.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Messages
              </div>
              {recentThreads.length === 0 && (
                <p className="text-sm text-slate-600">No recent threads.</p>
              )}
              <ul className="space-y-2">
                {recentThreads.map((t) => {
                  const last = t.messages[0];
                  return (
                    <li key={t.id} className="rounded-xl border p-3">
                      <div className="text-sm font-medium">{t.topic}</div>
                      {last ? (
                        <div className="mt-1 text-xs text-slate-600">
                          Last: “{trimLine(last.body)}” — {last.author?.name || last.authorId} ·{" "}
                          {format(last.createdAt, "MMM d, p")}
                        </div>
                      ) : (
                        <div className="mt-1 text-xs text-slate-600">No messages yet.</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50"
            href="/dashboard/expenses"
          >
            Add expense
          </Link>
          <Link
            className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50"
            href="/dashboard/messages"
          >
            New message
          </Link>
          <Link
            className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50"
            href="/dashboard/calendar"
          >
            Add event
          </Link>
          <Link
            className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50"
            href="/dashboard/reports"
          >
            Export PDF bundle
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function trimLine(s?: string) {
  if (!s) return "";
  const one = s.replace(/\s+/g, " ").trim();
  return one.length > 80 ? one.slice(0, 77) + "…" : one;
}
