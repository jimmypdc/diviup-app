// components/shared/empty.tsx
export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed p-6 text-center">
      <div className="text-sm font-medium">{title}</div>
      {children ? <div className="mt-1 text-xs text-slate-600">{children}</div> : null}
    </div>
  );
}
