export type Session =
  | { role: "customer"; customerId: string }
  | { role: "staff"; staffSelectedCustomerId: string; staffUsername: string; staffDisplayName: string };

const KEY = "driveRewards.session.v2";

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (!parsed || !("role" in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}
