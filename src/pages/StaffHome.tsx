import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { dbPromise, Customer, Rule } from "../db";
import { Card, TierPill, Toast } from "../ui";
import { getSession, setSession } from "../state";
import { addServicePoints } from "../actions";

export default function StaffHome() {
  const session = useMemo(() => getSession(), []);
  if (!session || session.role !== "staff") return <Navigate to="/login" replace />;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [selectedId, setSelectedId] = useState<string>(session.staffSelectedCustomerId ?? "c1");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function refresh() {
    const db = await dbPromise;
    const cs = await db.getAll("customers");
    cs.sort((a, b) => a.name.localeCompare(b.name));
    setCustomers(cs);

    const rs = await db.getAll("rules");
    rs.sort((a, b) => b.points - a.points);
    setRules(rs);

    setSelected((await db.get("customers", selectedId)) ?? null);
  }

  useEffect(() => { refresh(); }, [selectedId]);

  function onSelect(id: string) {
    setSelectedId(id);
    setSession({ ...session, staffSelectedCustomerId: id });
  }

  async function quickAdd(serviceCode: string) {
    setMsg(null);
    try {
      await addServicePoints(selectedId, serviceCode);
      setMsg({ kind: "ok", text: "Points added." });
      await refresh();
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to add points." });
    }
  }

  const filtered = customers.filter(c =>
    (c.name + " " + (c.vehicle ?? "") + " " + c.phone).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container">
      <div className="grid cols2">
        <Card title={`Welcome, ${session.staffDisplayName}`}>
          <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>Find customer</div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, vehicle..." />
          <div style={{ height: 10 }} />
          <select value={selectedId} onChange={(e) => onSelect(e.target.value)} style={{ width: "100%" }}>
            {filtered.map((c) => (
              <option key={c.id} value={c.id}>{c.name} — {c.vehicle ?? "Vehicle"}</option>
            ))}
            {filtered.length === 0 && <option value={selectedId}>No matches</option>}
          </select>

          {selected && (
            <>
              <div style={{ height: 12 }} />
              <div className="row">
                <TierPill tier={selected.tier} />
                <span className="pill">Points: <b>{selected.pointsBalance}</b></span>
                <span className="pill">Lifetime: <b>{selected.lifetimePoints}</b></span>
              </div>
              <div style={{ height: 8 }} />
              <div className="muted" style={{ fontSize: 13 }}>
                {selected.phone} • {selected.vehicle ?? "Vehicle"}
              </div>
              <div style={{ height: 8 }} />
              <div className="row">
                <Link to="/staff/redeem">Redeem rewards →</Link>
                <Link to="/staff/ledger">View ledger →</Link>
              </div>
            </>
          )}
        </Card>

        <Card title="Add Service Points">
          <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>
            Choose the completed service to award points.
          </div>

          <div className="grid cols2">
            {rules.map((r) => (
              <button key={r.serviceCode} className="primary" onClick={() => quickAdd(r.serviceCode)}>
                {r.label} (+{r.points})
              </button>
            ))}
          </div>

          {msg && <Toast kind={msg.kind}>{msg.text}</Toast>}
        </Card>
      </div>

      <div style={{ height: 12 }} />

      <div className="grid cols3">
        <Card title="Tools">
          <div className="grid" style={{ gap: 10 }}>
            <Link to="/staff/redeem">🎁 Redeem</Link>
            <Link to="/staff/ledger">📒 Ledger</Link>
            <Link to="/leaderboard">🏆 Leaderboard</Link>
            <Link to="/staff/admin">⚙️ Admin</Link>
            <Link to="/login">🔒 Sign out</Link>
          </div>
        </Card>

        <Card title="Quick pitch">
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
            “You earned points today. Once you reach 200 points, you can redeem a free car wash.
            Tire rotation earns 100 points — it levels you up quickly.”
          </div>
        </Card>

        <Card title="Storage">
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
            This app stores customer, rules, and transactions locally in IndexedDB.
          </div>
        </Card>
      </div>
    </div>
  );
}
