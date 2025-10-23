type Allocation = { userId: string; percentage: number; amount: number };
type ComputeResult = { allocations: Allocation[]; ruleSnapshot: unknown; flags: string[] };

export function computeAllocations(agreementJson: any | undefined, input: {
  familyId: string; amount: number; category: string;
}): ComputeResult {
  const percentA = agreementJson?.defaults?.[input.category]?.a ?? 50;
  const percentB = 100 - percentA;
  const parents: string[] = agreementJson?.parents ?? [];
  const a = Number((input.amount * percentA) / 100);
  const b = Number((input.amount * percentB) / 100);
  const allocations: Allocation[] = [
    { userId: parents[0] ?? "parentA", percentage: percentA, amount: Number(a.toFixed(2)) },
    { userId: parents[1] ?? "parentB", percentage: percentB, amount: Number(b.toFixed(2)) },
  ];
  const flags: string[] = [];
  if (agreementJson?.caps?.[input.category]) flags.push("cap_watch");
  return { allocations, ruleSnapshot: { agreementJson }, flags };
}
