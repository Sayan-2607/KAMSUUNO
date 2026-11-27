// Deterministic money math in whole rupees. AI/parsing only supplies inputs.
export type Entry = { id: string; date: string; contractor: string; hours: number; agreed: number; received: number; note?: string };
export const pendingOf = (e: Pick<Entry, "agreed" | "received">) => Math.max(0, e.agreed - e.received);
export function pendingByContractor(entries: Entry[]) {
  const m: Record<string, number> = {};
  for (const e of entries) { const p = pendingOf(e); if (p > 0) m[e.contractor] = (m[e.contractor] || 0) + p; }
  return m;
}
export const totalPending = (entries: Entry[]) => Object.values(pendingByContractor(entries)).reduce((a, b) => a + b, 0);
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
