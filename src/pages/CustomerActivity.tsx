import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { dbPromise, Txn } from "../db";
import { Card, formatDate } from "../ui";
import { getSession } from "../state";

export default function CustomerActivity() {
  const session = useMemo(() => getSession(), []);
  if (!session || session.role !== "customer") return <Navigate to="/login" replace />;
  const customerId = session.customerId;

  const [txns, setTxns] = useState<Txn[]>([]);

  useEffect(() => {
    (async () => {
      const db = await dbPromise;
      const all = await db.getAllFromIndex("transactions", "by-customer", customerId);
      all.sort((a, b) => b.createdAt - a.createdAt);
      setTxns(all);
    })();
  }, []);

  return (
    <div className="container">
      <Card title="Activity (Ledger)">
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
