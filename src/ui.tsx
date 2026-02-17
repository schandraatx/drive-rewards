import React from "react";

export function Card(props: { title?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="card">
      {(props.title || props.right) && (
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div style={{ fontWeight: 700 }}>{props.title}</div>
          <div>{props.right}</div>
        </div>
      )}
      {props.title && <div style={{ height: 8 }} />}
      {props.children}
    </div>
  );
}

export function Toast(props: { kind: "ok" | "err"; children: React.ReactNode }) {
  return <div className={`toast ${props.kind}`}>{props.children}</div>;
}

export function TierPill({ tier }: { tier: string }) {
  const map: Record<string, string> = { Bronze: "🥉", Silver: "🥈", Gold: "🥇" };
  return <span className="badge">{map[tier] ?? "⭐"} {tier}</span>;
}

export function formatDate(ts: number) {
  return new Date(ts).toLocaleString();
}
