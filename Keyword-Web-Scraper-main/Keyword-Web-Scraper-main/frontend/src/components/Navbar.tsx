import { MdLogout } from "react-icons/md";
import { useTheme } from "../contexts/ThemeContext";

function Navbar() {
  const { theme, toggleTheme } = useTheme();

  const logout = () => {
    window.location.href = "/logout";
  };

  return (
    <div className="top-navbar">
      <h4>Web Insight Generator</h4>

      <div className="navbar-right">
        <button
          className="navbar-theme-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>

        <button className="logout-btn" onClick={logout}>
          <MdLogout size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;