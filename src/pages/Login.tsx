import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Toast } from "../ui";
import { dbPromise, digitsOnly, StaffUser } from "../db";
import { clearSession, setSession } from "../state";

type Tab = "customer" | "staff";

export default function Login() {
  const nav = useNavigate();
  const [tab, setTab] = useState<Tab>("customer");

  const [custPhone, setCustPhone] = useState("5125550100");
  const [custPin, setCustPin] = useState("1111");

  const [staffUser, setStaffUser] = useState("staff");
  const [staffPass, setStaffPass] = useState("staff123");

  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => { clearSession(); }, []);

  async function loginCustomer() {
    setMsg(null);
    const phone = digitsOnly(custPhone);
    const pin = digitsOnly(custPin);
    if (phone.length < 10 || pin.length != 4) {
      setMsg({ kind: "err", text: "Enter a 10-digit phone and a 4-digit PIN." });
      return;
    }
    const db = await dbPromise;
    const customers = await db.getAll("customers");
    const match = customers.find(c => c.phone === phone && c.pin === pin);
    if (!match) { setMsg({ kind: "err", text: "Invalid phone or PIN." }); return; }
    setSession({ role: "customer", customerId: match.id });
    nav("/customer", { replace: true });
  }

  async function loginStaff() {
    setMsg(null);
    const db = await dbPromise;
    const s = await db.get("settings", "staff_users");
    const staffUsers = (s?.value ?? []) as StaffUser[];
    const match = staffUsers.find(u => u.username === staffUser && u.password === staffPass);
    if (!match) { setMsg({ kind: "err", text: "Invalid username or password." }); return; }
    setSession({ role: "staff", staffSelectedCustomerId: "c1", staffUsername: match.username, staffDisplayName: match.displayName });
    nav("/staff", { replace: true });
  }

  return (
    <div className="container">
      <div className="grid cols2">
        <Card title="Sign in">
          <div className="row">
            <button className={tab === "customer" ? "primary" : ""} onClick={() => setTab("customer")}>Customer</button>
            <button className={tab === "staff" ? "primary" : ""} onClick={() => setTab("staff")}>Shop Staff</button>
          </div>

          <div className="hr" />

          {tab === "customer" ? (
            <div style={{ display: "grid", gap: 10 }}>
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Phone</div>
                <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="5125550100" inputMode="tel" />
              </div>
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>PIN</div>
                <input value={custPin} onChange={(e) => setCustPin(e.target.value)} placeholder="1111" inputMode="numeric" />
              </div>
              <button className="primary" onClick={loginCustomer}>Continue</button>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Username</div>
                <input value={staffUser} onChange={(e) => setStaffUser(e.target.value)} placeholder="staff" />
              </div>
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Password</div>
                <input type="password" value={staffPass} onChange={(e) => setStaffPass(e.target.value)} placeholder="staff123" />
              </div>
              <button className="primary" onClick={loginStaff}>Continue</button>
            </div>
          )}

          {msg && <Toast kind={msg.kind}>{msg.text}</Toast>}
        </Card>

        <Card title="Test logins">
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.8 }}>
            <div><b>Customer (Jordan Lee)</b></div>
            <div>Phone: <span className="kbd">5125550100</span> • PIN: <span className="kbd">1111</span></div>
            <div style={{ height: 10 }} />
            <div><b>Customer (Asha K)</b></div>
            <div>Phone: <span className="kbd">5125550123</span> • PIN: <span className="kbd">2222</span></div>
            <div style={{ height: 10 }} />
            <div><b>Staff</b></div>
            <div>Username: <span className="kbd">staff</span> • Password: <span className="kbd">staff123</span></div>
            <div style={{ height: 10 }} />
            <div><b>Manager</b></div>
            <div>Username: <span className="kbd">manager</span> • Password: <span className="kbd">manager123</span></div>
          </div>
          <div className="footer">Data is stored locally in your browser (IndexedDB).</div>
        </Card>
      </div>
    </div>
  );
}
