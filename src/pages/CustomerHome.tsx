import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { dbPromise, Customer, TierThresholds, Txn } from "../db";
import { Card, TierPill, formatDate } from "../ui";
import { monthKey, progressToNextTier } from "../loyalty";
import { getSession } from "../state";

export default function CustomerHome() {
  const session = useMemo(() => getSession(), []);
  if (!session || session.role !== "customer") return <Navigate to="/login" replace />;

  const customerId = session.customerId;
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [thresholds, setThresholds] = useState<TierThresholds>({ silver: 500, gold: 1000 });
  const [recent, setRecent] = useState<Txn[]>([]);

  async function refresh() {
    const db = await dbPromise;
    setCustomer((await db.get("customers", customerId)) ?? null);

    const t = await db.get("settings", "tier_thresholds");
    setThresholds((t?.value ?? { silver: 500, gold: 1000 }) as TierThresholds);

    const all = await db.getAllFromIndex("transactions", "by-customer", customerId);
    all.sort((a, b) => b.createdAt - a.createdAt);
    setRecent(all.slice(0, 6));
  }

  useEffect(() => { refresh(); }, []);

  if (!customer) return <div className="container">Customer not found.</div>;

  const prog = progressToNextTier(customer.lifetimePoints, thresholds);
  const thisMonth = monthKey(Date.now());
  const earnedThisMonth = recent.filter(t => t.type === "earn" && monthKey(t.createdAt) === thisMonth)
                                .reduce((s, t) => s + t.points, 0);

  return (
    <div className="container">
      <div className="grid cols3">
        <Card title="My Points" right={<TierPill tier={customer.tier} />}>
          <div className="big">{customer.pointsBalance}</div>
          <div className="muted">available points</div>
          <div style={{ height: 10 }} />
          <div className="muted" style={{ fontSize: 13 }}>Lifetime points: <b>{customer.lifetimePoints}</b></div>
        </Card>

        <Card title="Progress">
          <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
            Next tier: <b>{prog.next}</b> — {prog.needed === 0 ? "max tier" : `${prog.needed} points to go`}
          </div>
          <div className="progress"><div style={{ width: `${prog.pct}%` }} /></div>
          <div style={{ height: 10 }} />
          <div className="muted" style={{ fontSize: 13 }}>Tip: Tire rotation gives <b>100</b> points.</div>
        </Card>

        <Card title="This Month">
          <div className="big">{earnedThisMonth}</div>
          <div className="muted">points earned (recent)</div>
          <div style={{ height: 10 }} />
          <div className="row">
            <Link to="/customer/rewards">Browse rewards →</Link>
            <span className="pill">{customer.vehicle ?? "Vehicle"}</span>
          </div>
        </Card>
      </div>

      <div style={{ height: 12 }} />

      <div className="grid cols2">
        <Card title="Recent Activity" right={<Link to="/customer/activity">View all</Link>}>
          <table className="table">
            <thead><tr><th>When</th><th>What</th><th>Points</th></tr></thead>
            <tbody>
              {recent.map((t) => (
                <tr key={t.id}>
                  <td className="muted">{formatDate(t.createdAt)}</td>
                  <td>{t.reason}</td>
                  <td>{t.type === "earn" ? `+${t.points}` : `-${t.points}`}</td>
                </tr>
              ))}
              {recent.length === 0 && <tr><td colSpan={3} className="muted">No activity yet.</td></tr>}
            </tbody>
          </table>
        </Card>

        <Card title="Quick Links">
          <div className="grid" style={{ gap: 10 }}>
            <Link to="/customer/rewards">🎁 Rewards</Link>
            <Link to="/customer/leaderboard">🏆 Leaderboard</Link>
            <Link to="/login">🔒 Sign out</Link>
          </div>
          <div className="footer">Offline-first: data is stored locally in your browser.</div>
        </Card>
      </div>
    </div>
  );
}
