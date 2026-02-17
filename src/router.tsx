import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import CustomerHome from "./pages/CustomerHome";
import CustomerRewards from "./pages/CustomerRewards";
import CustomerActivity from "./pages/CustomerActivity";
import Leaderboard from "./pages/Leaderboard";
import StaffHome from "./pages/StaffHome";
import StaffRedeem from "./pages/StaffRedeem";
import StaffLedger from "./pages/StaffLedger";
import Admin from "./pages/Admin";
import { getSession } from "./state";

export default function AppRouter() {
  const s = getSession();

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="logo" />
          <div>
            <h1>DriveRewards</h1>
            <div className="sub">AutoCare loyalty • Points • Rewards • Leaderboard</div>
          </div>
        </div>

        <nav className="nav">
          {!s ? (
            <NavLink to="/login" className={({isActive}) => isActive ? "active" : ""}>Login</NavLink>
          ) : s.role === "customer" ? (
            <>
              <NavLink to="/customer" className={({isActive}) => isActive ? "active" : ""}>Home</NavLink>
              <NavLink to="/customer/rewards" className={({isActive}) => isActive ? "active" : ""}>Rewards</NavLink>
              <NavLink to="/customer/activity" className={({isActive}) => isActive ? "active" : ""}>Activity</NavLink>
              <NavLink to="/customer/leaderboard" className={({isActive}) => isActive ? "active" : ""}>Leaderboard</NavLink>
              <NavLink to="/login" className={({isActive}) => isActive ? "active" : ""}>Sign out</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/staff" className={({isActive}) => isActive ? "active" : ""}>Staff</NavLink>
              <NavLink to="/staff/redeem" className={({isActive}) => isActive ? "active" : ""}>Redeem</NavLink>
              <NavLink to="/staff/ledger" className={({isActive}) => isActive ? "active" : ""}>Ledger</NavLink>
              <NavLink to="/leaderboard" className={({isActive}) => isActive ? "active" : ""}>Leaderboard</NavLink>
              <NavLink to="/staff/admin" className={({isActive}) => isActive ? "active" : ""}>Admin</NavLink>
              <NavLink to="/login" className={({isActive}) => isActive ? "active" : ""}>Sign out</NavLink>
            </>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to={s ? (s.role === "customer" ? "/customer" : "/staff") : "/login"} replace />} />
        <Route path="/login" element={<Login />} />

        <Route path="/customer" element={<CustomerHome />} />
        <Route path="/customer/rewards" element={<CustomerRewards />} />
        <Route path="/customer/activity" element={<CustomerActivity />} />
        <Route path="/customer/leaderboard" element={<Leaderboard />} />

        <Route path="/staff" element={<StaffHome />} />
        <Route path="/staff/redeem" element={<StaffRedeem />} />
        <Route path="/staff/ledger" element={<StaffLedger />} />
        <Route path="/staff/admin" element={<Admin />} />

        <Route path="/leaderboard" element={<Leaderboard />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}
