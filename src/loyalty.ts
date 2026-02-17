import { Tier, TierThresholds } from "./db";

export function computeTier(lifetimePoints: number, t: TierThresholds): Tier {
  if (lifetimePoints >= t.gold) return "Gold";
  if (lifetimePoints >= t.silver) return "Silver";
  return "Bronze";
}

export function progressToNextTier(lifetimePoints: number, t: TierThresholds) {
  if (lifetimePoints >= t.gold) return { next: "Gold" as const, pct: 100, needed: 0 };

  if (lifetimePoints >= t.silver) {
    const needed = t.gold - lifetimePoints;
    const pct = ((lifetimePoints - t.silver) / (t.gold - t.silver)) * 100;
    return { next: "Gold" as const, pct: clamp(pct), needed };
  }

  const needed = t.silver - lifetimePoints;
  const pct = (lifetimePoints / t.silver) * 100;
  return { next: "Silver" as const, pct: clamp(pct), needed };
}

function clamp(x: number) {
  return Math.max(0, Math.min(100, x));
}

export function monthKey(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
