import { CalendarCheck2, LogOut, Moon, Sun } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar({ minimal = false }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSectionLink = (e, sectionId, fallbackRoute) => {
    if (location.pathname === "/") {
      e.preventDefault();
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    } else if (fallbackRoute) {
      e.preventDefault();
      navigate(fallbackRoute);
    }
  };

  return (
    <header className={`navbar ${minimal ? "navbar-minimal" : ""}`}>
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <CalendarCheck2 size={15} />
          </span>
          <span>MetroBook</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={(e) => {
              if (location.pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            Home
          </NavLink>
          <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Service
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={(e) => handleSectionLink(e, "about", "/about")}
          >
            About
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={(e) => handleSectionLink(e, "contact", "/contact")}
          >
            Contact
          </NavLink>

          {user && (
            <NavLink
              to="/my-bookings"
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              My Bookings
            </NavLink>
          )}

          {user?.is_staff && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            title={`Switch to ${theme === "light" ? "Dark" : "Light"} theme`}
          >
            {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
            <span>{theme === "light" ? "Dark" : "Light"}</span>
          </button>

          {user ? (
            <>
              <div className="user-pill">
                <span>{user.full_name || user.username}</span>
                {user.is_staff && <span className="role-chip">Admin</span>}
              </div>
              <button
                type="button"
                className={minimal ? "nav-quiet-btn" : "btn btn-secondary btn-sm"}
                onClick={handleLogout}
              >
                <LogOut size={13} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={minimal ? "nav-quiet-link" : "btn btn-secondary btn-sm"}>
                Log in
              </Link>
              <Link to="/register" className={minimal ? "nav-quiet-link" : "btn btn-primary btn-sm"}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
