import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { dbPromise, Customer } from "../db";
import { Card } from "../ui";
import { monthKey } from "../loyalty";
import { getSession } from "../state";

type Row = { customer: Customer; points: number; rank: number };

export default function Leaderboard() {
  const session = useMemo(() => getSession(), []);
  if (!session) return <Navigate to="/login" replace />;

  const highlightId = session.role === "customer" ? session.customerId : session.staffSelectedCustomerId;
  const [rows, setRows] = useState<Row[]>([]);
  const [month, setMonth] = useState<string>(monthKey(Date.now()));

  useEffect(() => {
    (async () => {
      const db = await dbPromise;
      const customers = await db.getAll("customers");
      const allTx = await db.getAll("transactions");

      const byCustomer = new Map<string, number>();
      for (const t of allTx) {
        if (t.type !== "earn") continue;
        if (monthKey(t.createdAt) !== month) continue;
        byCustomer.set(t.customerId, (byCustomer.get(t.customerId) ?? 0) + t.points);
      }

      const scored = customers
        .map((c) => ({ customer: c, points: byCustomer.get(c.id) ?? 0 }))
        .sort((a, b) => b.points - a.points);

      setRows(scored.map((s, i) => ({ ...s, rank: i + 1 })).slice(0, 10));
    })();
  }, [month]);

  return (
    <div className="container">
      <Card title="Leaderboard (Monthly Points)" right={
        <div className="row">
          <span className="pill">Month: {month}</span>
          <button onClick={() => setMonth(monthKey(Date.now()))}>This month</button>
        </div>
      }>
        <table className="table">
          <thead><tr><th>#</th><th>Customer</th><th>Vehicle</th><th>Points</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.customer.id} style={r.customer.id === highlightId ? { background: "rgba(103,232,249,.08)" } : undefined}>
                <td>{r.rank}</td>
                <td>{r.customer.name}</td>
                <td className="muted">{r.customer.vehicle ?? "-"}</td>
                <td><b>{r.points}</b></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="muted">No points yet this month.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
