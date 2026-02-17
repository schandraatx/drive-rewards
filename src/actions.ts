import { dbPromise, uid, TierThresholds } from "./db";
import { computeTier } from "./loyalty";

async function getThresholds(): Promise<TierThresholds> {
  const db = await dbPromise;
  const v = await db.get("settings", "tier_thresholds");
  return (v?.value ?? { silver: 500, gold: 1000 }) as TierThresholds;
}

export async function addServicePoints(customerId: string, serviceCode: string) {
  const db = await dbPromise;
  const rule = await db.get("rules", serviceCode);
  if (!rule) throw new Error("Unknown service rule");

  const customer = await db.get("customers", customerId);
  if (!customer) throw new Error("Customer not found");

  const thresholds = await getThresholds();

  customer.pointsBalance += rule.points;
  customer.lifetimePoints += rule.points;
  customer.tier = computeTier(customer.lifetimePoints, thresholds);

  const txn = {
    id: uid("txn"),
    customerId,
    type: "earn" as const,
    points: rule.points,
    reason: rule.label,
    serviceCode,
    createdAt: Date.now(),
  };

  const tx = db.transaction(["customers", "transactions"], "readwrite");
  await tx.objectStore("customers").put(customer);
  await tx.objectStore("transactions").put(txn);
  await tx.done;
}

export async function redeemReward(customerId: string, rewardId: string) {
  const db = await dbPromise;
  const reward = await db.get("rewards", rewardId);
  if (!reward) throw new Error("Reward not found");

  const customer = await db.get("customers", customerId);
  if (!customer) throw new Error("Customer not found");

  if (customer.pointsBalance < reward.costPoints) throw new Error("Not enough points");

  customer.pointsBalance -= reward.costPoints;

  const txn = {
    id: uid("txn"),
    customerId,
    type: "redeem" as const,
    points: reward.costPoints,
    reason: `Redeemed: ${reward.label}`,
    createdAt: Date.now(),
  };

  const tx = db.transaction(["customers", "transactions"], "readwrite");
  await tx.objectStore("customers").put(customer);
  await tx.objectStore("transactions").put(txn);
  await tx.done;
}

export async function resetData() {
  const db = await dbPromise;
  await db.clear("customers");
  await db.clear("transactions");
  await db.clear("rules");
  await db.clear("rewards");
  await db.clear("settings");
}
