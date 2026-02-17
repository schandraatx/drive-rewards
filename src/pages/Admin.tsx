import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { dbPromise, Reward, Rule, TierThresholds } from "../db";
import { Card, Toast } from "../ui";
import { getSession } from "../state";
import { resetData } from "../actions";
import { seedIfEmpty } from "../seed";

export default function Admin() {
  const session = useMemo(() => getSession(), []);
  if (!session || session.role !== "staff") return <Navigate to="/login" replace />;

  const [rules, setRules] = useState<Rule[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [thresholds, setThresholds] = useState<TierThresholds>({ silver: 500, gold: 1000 });
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function refresh() {
    const db = await dbPromise;
    const rs = await db.getAll("rules");
    rs.sort((a, b) => a.label.localeCompare(b.label));
    setRules(rs);

    const rws = await db.getAll("rewards");
    rws.sort((a, b) => a.costPoints - b.costPoints);
    setRewards(rws);

    const t = await db.get("settings", "tier_thresholds");
    setThresholds((t?.value ?? { silver: 500, gold: 1000 }) as TierThresholds);
  }

  useEffect(() => { refresh(); }, []);

  async function saveRule(r: Rule) {
    setMsg(null);
    try {
      const db = await dbPromise;
      await db.put("rules", r);
      setMsg({ kind: "ok", text: "Saved rule." });
      await refresh();
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Save failed." });
    }
  }

  async function saveReward(r: Reward) {
    setMsg(null);
    try {
      const db = await dbPromise;
      await db.put("rewards", r);
      setMsg({ kind: "ok", text: "Saved reward." });
      await refresh();
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Save failed." });
    }
  }

  async function saveThresholds() {
    setMsg(null);
    try {
      const db = await dbPromise;
      await db.put("settings", { key: "tier_thresholds", value: thresholds });
      setMsg({ kind: "ok", text: "Saved tier thresholds." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Save failed." });
    }
  }

  async function hardReset() {
    setMsg(null);
    try {
      await resetData();
      await seedIfEmpty();
      setMsg({ kind: "ok", text: "Data reset complete." });
      await refresh();
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Reset failed." });
    }
  }

  return (
    <div className="container">
      <div className="grid cols2">
        <Card title="Point Rules">
          <table className="table">
            <thead><tr><th>Service</th><th>Code</th><th>Points</th><th /></tr></thead>
            <tbody>
              {rules.map((r) => (<RuleRow key={r.serviceCode} rule={r} onSave={saveRule} />))}
              {rules.length === 0 && <tr><td colSpan={4} className="muted">No rules.</td></tr>}
            </tbody>
          </table>
        </Card>

        <Card title="Rewards">
          <table className="table">
            <thead><tr><th>Reward</th><th>Cost</th><th /></tr></thead>
            <tbody>
              {rewards.map((r) => (<RewardRow key={r.id} reward={r} onSave={saveReward} />))}
              {rewards.length === 0 && <tr><td colSpan={3} className="muted">No rewards.</td></tr>}
            </tbody>
          </table>
        </Card>
      </div>

      <div style={{ height: 12 }} />

      <div className="grid cols3">
        <Card title="Tier Thresholds">
          <div className="row">
            <label className="muted" style={{ fontSize: 13 }}>Silver ≥</label>
            <input value={thresholds.silver} onChange={(e) => setThresholds({ ...thresholds, silver: Number(e.target.value) })} style={{ width: 140 }} inputMode="numeric" />
            <label className="muted" style={{ fontSize: 13 }}>Gold ≥</label>
            <input value={thresholds.gold} onChange={(e) => setThresholds({ ...thresholds, gold: Number(e.target.value) })} style={{ width: 140 }} inputMode="numeric" />
          </div>
          <div style={{ height: 10 }} />
          <button className="primary" onClick={saveThresholds}>Save thresholds</button>
        </Card>

        <Card title="Reset data">
          <button className="danger" onClick={hardReset}>Reset</button>
          <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>Clears local data and restores defaults.</div>
        </Card>

        <Card title="Status">
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
            Changes apply immediately across staff and customer views on this device.
          </div>
          {msg && <Toast kind={msg.kind}>{msg.text}</Toast>}
        </Card>
      </div>
    </div>
  );
}

function RuleRow({ rule, onSave }: { rule: Rule; onSave: (r: Rule) => void }) {
  const [draft, setDraft] = useState(rule);
  return (
    <tr>
      <td><input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} /></td>
      <td className="muted">{draft.serviceCode}</td>
      <td><input value={draft.points} onChange={(e) => setDraft({ ...draft, points: Number(e.target.value) })} inputMode="numeric" style={{ width: 110 }} /></td>
      <td><button className="primary" onClick={() => onSave(draft)}>Save</button></td>
    </tr>
  );
}

function RewardRow({ reward, onSave }: { reward: Reward; onSave: (r: Reward) => void }) {
  const [draft, setDraft] = useState(reward);
  return (
    <tr>
      <td><input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} /></td>
      <td><input value={draft.costPoints} onChange={(e) => setDraft({ ...draft, costPoints: Number(e.target.value) })} inputMode="numeric" style={{ width: 140 }} /></td>
      <td><button className="primary" onClick={() => onSave(draft)}>Save</button></td>
    </tr>
  );
}
