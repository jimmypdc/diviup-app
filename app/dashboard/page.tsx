export default function DashboardHome() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="card p-6">
        <h2 className="font-semibold text-lg">Quick actions</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <a className="btn-primary" href="/dashboard/expenses">Add expense</a>
          <a className="btn-outline" href="/dashboard/reports">Export PDF</a>
        </div>
      </div>
      <div className="card p-6">
        <h2 className="font-semibold text-lg">Balances</h2>
        <p className="text-sm text-slate-600 mt-2">Coming soon: reconciliation & arrears.</p>
      </div>
    </div>
  );
}
