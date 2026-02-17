import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { dbPromise, Customer, Txn } from "../db";
import { Card, formatDate } from "../ui";
import { getSession } from "../state";

export default function StaffLedger() {
  const session = useMemo(() => getSession(), []);
  if (!session || session.role !== "staff") return <Navigate to="/login" replace />;
  const customerId = session.staffSelectedCustomerId;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [txns, setTxns] = useState<Txn[]>([]);

  useEffect(() => {
    (async () => {
      const db = await dbPromise;
      setCustomer((await db.get("customers", customerId)) ?? null);
      const all = await db.getAllFromIndex("transactions", "by-customer", customerId);
      all.sort((a, b) => b.createdAt - a.createdAt);
      setTxns(all);
    })();
  }, [customerId]);

  if (!customer) return <div className="container">Customer not found.</div>;

  return (
    <div className="container">
      <Card title="Customer Ledger" right={<span className="badge">{customer.name} • {customer.vehicle ?? "Vehicle"}</span>}>
        <table className="table">
          <thead><tr><th>When</th><th>Reason</th><th>Points</th></tr></thead>
          <tbody>
            {txns.map((t) => (
              <tr key={t.id}>
                <td className="muted">{formatDate(t.createdAt)}</td>
                <td>{t.reason}</td>
                <td>{t.type === "earn" ? `+${t.points}` : `-${t.points}`}</td>
              </tr>
            ))}
            {txns.length === 0 && <tr><td colSpan={3} className="muted">No transactions yet.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
