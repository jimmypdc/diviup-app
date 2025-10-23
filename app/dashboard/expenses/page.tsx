import { ExpenseForm } from "@/components/expenses/ExpenseForm";

export default function ExpensesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Expenses</h1>
      <p className="text-sm text-slate-600">Upload a receipt, OCR & rules engine wire in next step.</p>
      <ExpenseForm />
    </div>
  );
}
