import { dbPromise, Customer, Reward, Rule, StaffUser, TierThresholds } from "./db";

export async function seedIfEmpty() {
  const db = await dbPromise;
  const seeded = await db.get("settings", "seeded");
  if (seeded?.value) return;

  const customers: Customer[] = [
    { id: "c1", name: "Jordan Lee", phone: "5125550100", pin: "1111", vehicle: "Honda CR-V", pointsBalance: 120, lifetimePoints: 620, tier: "Silver" },
    { id: "c2", name: "Asha K", phone: "5125550123", pin: "2222", vehicle: "Toyota Camry", pointsBalance: 40, lifetimePoints: 240, tier: "Bronze" },
    { id: "c3", name: "Miguel R", phone: "5125550456", pin: "3333", vehicle: "Ford F-150", pointsBalance: 860, lifetimePoints: 1320, tier: "Gold" }
  ];

  const rules: Rule[] = [
    { serviceCode: "OIL_CHANGE", label: "Oil Change", points: 50 },
    { serviceCode: "TIRE_ROTATION", label: "Tire Rotation", points: 100 },
    { serviceCode: "BRAKE_INSPECTION", label: "Brake Inspection", points: 75 },
    { serviceCode: "FULL_SERVICE", label: "Full Service Package", points: 200 },
    { serviceCode: "REFERRAL", label: "Referral Bonus", points: 150 }
  ];

  const rewards: Reward[] = [
    { id: "r1", label: "Free Car Wash", costPoints: 200 },
    { id: "r2", label: "10% Off Next Service", costPoints: 300 },
    { id: "r3", label: "Free Oil Change", costPoints: 500 }
  ];

  const thresholds: TierThresholds = { silver: 500, gold: 1000 };

  const staffUsers: StaffUser[] = [
    { username: "staff", password: "staff123", displayName: "Service Advisor" },
    { username: "manager", password: "manager123", displayName: "Shop Manager" }
  ];

  const tx = db.transaction(["customers", "rules", "rewards", "settings"], "readwrite");
  for (const c of customers) await tx.objectStore("customers").put(c);
  for (const r of rules) await tx.objectStore("rules").put(r);
  for (const rw of rewards) await tx.objectStore("rewards").put(rw);

  await tx.objectStore("settings").put({ key: "tier_thresholds", value: thresholds });
  await tx.objectStore("settings").put({ key: "staff_users", value: staffUsers });
  await tx.objectStore("settings").put({ key: "seeded", value: true });
  await tx.done;
}
