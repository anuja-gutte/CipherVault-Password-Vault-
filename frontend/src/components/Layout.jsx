import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import api from "../api/api";
import { LogOutIcon, PlusIcon, ShieldLockIcon } from "./Icons";

function Layout() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dbStatus, setDbStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    api
      .get("/auth/me")
      .then((res) => {
        if (active) setUser(res.data.user);
      })
      .catch(() => {
        // Handled by api interceptor if token expired
      });

    api
      .get("/test-db")
      .then(() => {
        if (active) setDbStatus("connected");
      })
      .catch(() => {
        if (active) setDbStatus("offline");
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const userInitial = user?.email ? user.email.charAt(0) : "U";
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/dashboard" className="brand-link">
            <span className="brand-icon">
              <ShieldLockIcon size={18} />
            </span>
            <span>CipherVault</span>
          </NavLink>

          <nav className="topbar-nav">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Vault
            </NavLink>

            <NavLink
              to="/add-credential"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <PlusIcon size={14} />
              <span>New Entry</span>
            </NavLink>

            {user && (
              <div
                className="user-pill"
                title={memberSince ? `Member since ${memberSince}` : user.email}
              >
                <span className="user-avatar">{userInitial}</span>
                <span className="user-email">{user.email}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="btn-ghost-logout"
            >
              <LogOutIcon size={14} />
              <span>Logout</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="main-container">
        <Outlet />
      </main>

      <footer className="vault-footer">
        <div className="vault-footer-inner">
          <span>AES-256-GCM Encrypted Storage</span>
          <span className="status-badge">
            <span
              className={`status-dot ${dbStatus === "offline" ? "offline" : ""}`}
            />
            {dbStatus === "connected"
              ? "Vault API & Database Connected"
              : dbStatus === "offline"
              ? "Database Offline"
              : "Checking Connection..."}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
