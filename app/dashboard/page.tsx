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
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return <div className="p-6">Please sign in.</div>;

  const userId = session.user.id;
  let effectiveFamilyId = (session as any).familyId as string | undefined;

  // ---------------------------
  // Landing params from signup:
  // ---------------------------
  const prefName =
    typeof searchParams?.prefName === "string" ? searchParams.prefName.trim() : "";
  const famName =
    typeof searchParams?.familyName === "string" ? searchParams.familyName.trim() : "";
  const invite =
    typeof searchParams?.inviteCode === "string" ? searchParams.inviteCode.trim() : "";

  // ---------------------------------------------
  // Safety net: ensure a family exists for user
  // ---------------------------------------------
  if (!effectiveFamilyId) {
    const membership = await prisma.familyMember.findFirst({
      where: { userId },
      select: { familyId: true },
    });

    if (membership?.familyId) {
      effectiveFamilyId = membership.familyId;
    } else {
      const fam = await prisma.family.create({
        data: {
          name: `${session.user.name ?? "Family"} (${session.user.email ?? "member"})`,
          members: { create: { userId, role: "parent" } },
        },
        select: { id: true },
      });
      effectiveFamilyId = fam.id;
    }
  }

  // ------------------------------------------------
  // Invite code: join existing family for this view
  // ------------------------------------------------
  if (invite) {
    const target = await prisma.family.findFirst({
      where: {
        OR: [{ inviteCode: invite }, { id: invite }],
      },
      select: { id: true },
    });

    if (target) {
      const already = await prisma.familyMember.findUnique({
        where: { familyId_userId: { familyId: target.id, userId } },
      });
      if (!already) {
        await prisma.familyMember.create({
          data: { familyId: target.id, userId, role: "parent" },
        });
      }
      effectiveFamilyId = target.id;
    }
  }

  // ------------------------------------------------
  // Apply preferred profile & family name (idempotent)
  // ------------------------------------------------
  if (prefName) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    if (!user?.name || user.name !== prefName) {
      await prisma.user.update({ where: { id: userId }, data: { name: prefName } });
    }
  }

  if (famName) {
    const fam = await prisma.family.findUnique({
      where: { id: effectiveFamilyId! },
      include: { members: true },
    });
    if (fam) {
      const generic = /Family\s*\(/i.test(fam.name) || /^Family$/i.test(fam.name);
      if (fam.members.length <= 1 || generic) {
        await prisma.family.update({ where: { id: fam.id }, data: { name: famName } });
      }
    }
  }

  // ----------------
  // Overview queries
  // ----------------
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [upcomingEvents, recentExpenses, myOwedAllocations, recentThreads] =
    await Promise.all([
      prisma.calendarEvent.findMany({
        where: { familyId: effectiveFamilyId!, startAt: { gte: now, lte: weekFromNow } },
        orderBy: { startAt: "asc" },
        take: 5,
      }),
      prisma.expense.findMany({
        where: { familyId: effectiveFamilyId! },
        orderBy: { createdAt: "desc" },
        include: { allocations: true, payer: true },
        take: 5,
      }),
      prisma.allocation.aggregate({
        _sum: { amount: true },
        where: { userId, status: { in: ["owed"] }, expense: { familyId: effectiveFamilyId! } },
      }),
      prisma.messageThread.findMany({
        where: { familyId: effectiveFamilyId! },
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

  const owedToMeAgg = await prisma.allocation.aggregate({
    _sum: { amount: true },
    where: {
      status: { in: ["owed"] },
      userId: { not: userId },
      expense: { familyId: effectiveFamilyId!, payerId: userId },
    },
  });

  const myOwe = Number(myOwedAllocations._sum.amount ?? 0);
  const theyOwe = Number(owedToMeAgg._sum.amount ?? 0);

  const showWelcome =
    upcomingEvents.length === 0 &&
    recentExpenses.length === 0 &&
    recentThreads.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-slate-600 text-sm">
          Here’s what’s coming up and where balances stand for your family.
        </p>
      </div>

      {/* Welcome checklist for fresh families */}
      {showWelcome && (
        <Card>
          <CardHeader>
            <CardTitle>Get started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ChecklistRow n="1" title="Add your co-parent" hint="Share your family’s invite code so they can join." href="/dashboard/profile" link="View profile" />
            <ChecklistRow n="2" title="Add your first event" hint="Exchanges, school, appointments, travel—keep everyone aligned." href="/dashboard/calendar" link="Open calendar" />
            <ChecklistRow n="3" title="Log an expense" hint="Upload a receipt—Diviup will split it automatically by your rules." href="/dashboard/expenses" link="Add expense" />
          </CardContent>
        </Card>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Upcoming (7 days)" value={String(upcomingEvents.length)} hint="Calendar events" />
        <KpiCard title="You owe" value={`$${myOwe.toFixed(2)}`} hint="Open allocations" />
        <KpiCard title="Owed to you" value={`$${theyOwe.toFixed(2)}`} hint="Open allocations from others" />
        <KpiCard title="Recent expenses" value={String(recentExpenses.length)} hint="Last 5 submitted" />
      </div>

      {/* Upcoming + Recent activity */}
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
          <Link className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50" href="/dashboard/expenses">
            Add expense
          </Link>
          <Link className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50" href="/dashboard/messages">
            New message
          </Link>
          <Link className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50" href="/dashboard/calendar">
            Add event
          </Link>
          <Link className="rounded-xl border px-4 py-3 text-sm font-medium hover:bg-slate-50" href="/dashboard/reports">
            Export PDF bundle
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function KpiCard({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-sm">{title}</CardTitle></CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
        <div className="mt-2 text-xs text-slate-500">{hint}</div>
      </CardContent>
    </Card>
  );
}

function ChecklistRow({
  n, title, hint, href, link,
}: {
  n: string;
  title: string;
  hint: string;
  href: string;
  link: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border">{n}</span>
      <div>
        <div className="font-medium">{title}</div>
        <div className="text-slate-600 text-xs">{hint}</div>
      </div>
      <Link href={href} className="ml-auto underline hover:no-underline">{link}</Link>
    </div>
  );
}

function trimLine(s?: string) {
  if (!s) return "";
  const one = s.replace(/\s+/g, " ").trim();
  return one.length > 80 ? one.slice(0, 77) + "…" : one;
}
