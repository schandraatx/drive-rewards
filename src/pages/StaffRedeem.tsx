import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { dbPromise, Customer, Reward } from "../db";
import { Card, Toast } from "../ui";
import { getSession } from "../state";
import { redeemReward } from "../actions";

export default function StaffRedeem() {
  const session = useMemo(() => getSession(), []);
  if (!session || session.role !== "staff") return <Navigate to="/login" replace />;
  const customerId = session.staffSelectedCustomerId;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function refresh() {
    const db = await dbPromise;
    setCustomer((await db.get("customers", customerId)) ?? null);
    const r = await db.getAll("rewards");
    r.sort((a, b) => a.costPoints - b.costPoints);
    setRewards(r);
  }

  useEffect(() => { refresh(); }, [customerId]);

  async function doRedeem(id: string) {
    setMsg(null);
    try {
      await redeemReward(customerId, id);
      setMsg({ kind: "ok", text: "Redeemed for customer." });
      await refresh();
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Redeem failed." });
    }
  }

  if (!customer) return <div className="container">Customer not found.</div>;

  return (
    <div className="container">
      <Card title="Redeem Rewards" right={<span className="badge">{customer.name} • Points: <b>{customer.pointsBalance}</b></span>}>
        <table className="table">
          <thead><tr><th>Reward</th><th>Cost</th><th /></tr></thead>
          <tbody>
            {rewards.map((r) => {
              const can = customer.pointsBalance >= r.costPoints;
              return (
                <tr key={r.id}>
                  <td>{r.label}</td>
                  <td className="muted">{r.costPoints}</td>
                  <td>
                    <button className={can ? "primary" : ""} disabled={!can} onClick={() => doRedeem(r.id)}>
                      Redeem
                    </button>
                  </td>
                </tr>
              );
            })}
            {rewards.length === 0 && <tr><td colSpan={3} className="muted">No rewards configured.</td></tr>}
          </tbody>
        </table>
        {msg && <Toast kind={msg.kind}>{msg.text}</Toast>}
      </Card>
    </div>
  );
}
