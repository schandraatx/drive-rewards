import { openDB, DBSchema } from "idb";

export type Role = "customer" | "staff";
export type Tier = "Bronze" | "Silver" | "Gold";

export type Customer = {
  id: string;
  name: string;
  phone: string; // digits only
  vehicle?: string;
  pointsBalance: number;
  lifetimePoints: number;
  tier: Tier;
  pin: string; // 4 digits
};

export type Txn = {
  id: string;
  customerId: string;
  type: "earn" | "redeem";
  points: number;
  reason: string;
  serviceCode?: string;
  createdAt: number;
};

export type Rule = {
  serviceCode: string;
  label: string;
  points: number;
};

export type Reward = {
  id: string;
  label: string;
  costPoints: number;
};

export type TierThresholds = {
  silver: number;
  gold: number;
};

export type StaffUser = {
  username: string;
  password: string;
  displayName: string;
};

interface LoyaltyDB extends DBSchema {
  customers: { key: string; value: Customer };
  transactions: {
    key: string;
    value: Txn;
    indexes: { "by-customer": string; "by-createdAt": number };
  };
  rules: { key: string; value: Rule };
  rewards: { key: string; value: Reward };
  settings: { key: string; value: { key: string; value: any } };
}

export const dbPromise = openDB<LoyaltyDB>("autocare-loyalty-db", 1, {
  upgrade(db) {
    db.createObjectStore("customers", { keyPath: "id" });

    const tx = db.createObjectStore("transactions", { keyPath: "id" });
    tx.createIndex("by-customer", "customerId");
    tx.createIndex("by-createdAt", "createdAt");

    db.createObjectStore("rules", { keyPath: "serviceCode" });
    db.createObjectStore("rewards", { keyPath: "id" });
    db.createObjectStore("settings", { keyPath: "key" });
  },
});

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

export function digitsOnly(s: string) {
  return (s ?? "").replace(/\D/g, "");
}
