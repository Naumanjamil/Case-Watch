import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "../design/DesignStyles";
import { useAuth } from "../lib/auth-context";
import { DIRECTORY_NAME, NOTIFICATIONS, OWNER } from "../lib/directory-data";

function NavItem({ to, icon, label, dot }: { to: string; icon: string; label: string; dot?: boolean }) {
  return (
    <NavLink to={to} className={`nav-item${dot ? " cw-has-dot" : ""}`}>
      {dot ? (
        <span className="cw-ic"><Icon name={icon} /><span className="cw-dot"></span></span>
      ) : (
        <Icon name={icon} />
      )}
      <span className="nav-label">{label}</span>
      <span className="cw-tip" role="tooltip">{label}</span>
    </NavLink>
  );
}

/** Rail pages (provider detail, import) start collapsed, as in the design; the pin keeps them open. */
const PIN_KEY = "cw-rail-pinned";
function readPin() {
  try {
    return localStorage.getItem(PIN_KEY) === "1";
  } catch {
    return false;
  }
}

/** The Directory Owner portal frame: Analytics & Reporting, Providers and Notifications, with Settings in the footer. */
export function DirectoryShell({ children, overlay, rail = false }: { children: React.ReactNode; overlay?: React.ReactNode; rail?: boolean }) {
  const { logout } = useAuth();
  const [railPinned, setPinned] = useState(readPin);
  // List pages keep the sidebar open; only rail pages collapse.
  const pinned = !rail || railPinned;
  const togglePin = (v: boolean) => {
    setPinned(v);
    try { localStorage.setItem(PIN_KEY, v ? "1" : "0"); } catch { /* storage unavailable */ }
  };
  const unread = NOTIFICATIONS.some((n) => n.unread);
  const initials = OWNER.name.split(" ").map((w) => w[0]).join("");

  return (
    <div className="app" data-cw-rail={rail ? "" : undefined} style={{ "--size-sidebar": "240px", "--size-page": "100%" } as React.CSSProperties}>
      <aside className="sidebar" aria-label="Sidebar">
        <input type="checkbox" id="cw-pin" className="sr-only" checked={pinned} disabled={!rail} onChange={(e) => togglePin(e.target.checked)} />
        <div className="cw-sb-top">
          <span className="cw-sb-logo"><img src="/assets/logos/case-watch-logo.svg" alt="Case Watch" /></span>
          {rail && <label htmlFor="cw-pin" className="icon-btn btn-ghost cw-pin" data-size="sm" aria-label={pinned ? "Collapse sidebar" : "Keep sidebar open"} title={pinned ? "Collapse sidebar" : "Keep sidebar open"}>
            <Icon name="panel-left" />
            <span className="cw-tip" role="tooltip">{pinned ? "Collapse sidebar" : "Keep sidebar open"}</span>
          </label>}
        </div>
        <div>
          <div className="sidebar-label">Workspace</div>
          <nav className="sidebar-nav" aria-label="Workspace">
            <NavItem to="/directory/analytics" icon="activity" label="Analytics & Reporting" />
            <NavItem to="/directory/providers" icon="building-2" label="Providers" />
            <NavItem to="/directory/notifications" icon="bell" label="Notifications" dot={unread} />
          </nav>
        </div>
        <div className="sidebar-footer">
          <NavItem to="/directory/settings" icon="settings" label="Settings" />
          <div className="nav-item cw-me">
            <span className="avatar" data-tone="brand">{initials}</span>
            <span className="nav-label cw-me-text">
              <span className="cw-me-name">{OWNER.name}</span>
              <span className="cw-me-sub">{DIRECTORY_NAME}</span>
            </span>
            <button type="button" className="icon-btn btn-ghost cw-me-logout" data-size="sm" aria-label="Log out" onClick={() => logout("manual")}>
              <Icon name="log-out" />
            </button>
            <span className="cw-tip" role="tooltip">{OWNER.name}</span>
          </div>
        </div>
      </aside>
      <div className="app-main">
        {children}
        {overlay}
      </div>
    </div>
  );
}
