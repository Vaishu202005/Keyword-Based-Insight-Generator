import { Link, useLocation } from "react-router-dom";
import {
  MdDashboard,
  MdSearch,
  MdDescription,
  MdPerson,
  MdSettings,
  MdLogout,
} from "react-icons/md";

function Sidebar() {
  const location = useLocation();
  const username = localStorage.getItem("username") || "User";

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: <MdDashboard size={20} />, color: "nav-violet" },
    { to: "/search", label: "Search", icon: <MdSearch size={20} />, color: "nav-cyan" },
    { to: "/reports", label: "Reports", icon: <MdDescription size={20} />, color: "nav-pink" },
    { to: "/profile", label: "Profile", icon: <MdPerson size={20} />, color: "nav-amber" },
    { to: "/settings", label: "Settings", icon: <MdSettings size={20} />, color: "nav-emerald" },
  ];

  const logout = () => {
    window.location.href = "/logout";
  };

  return (
    <div className="sidebar">
      <h3>🔍 Insight</h3>

      <div className="sidebar-nav">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`${link.color} ${location.pathname === link.to ? "active" : ""}`}
          >
            <span className="nav-icon-wrap">{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-username">{username}</span>
            <span className="sidebar-role">Member</span>
          </div>
        </div>

        <button className="sidebar-logout" onClick={logout}>
          <MdLogout size={18} />
        </button>
      </div>
    </div>
  );
}

export default Sidebar;