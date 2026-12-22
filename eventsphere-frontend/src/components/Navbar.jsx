import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const goDashboard = () => {
    if (!user) return navigate("/login");
    if (user.role === "admin") return navigate("/admin");
    if (user.role === "organizer") return navigate("/organizer");
    if (user.role === "exhibitor") return navigate("/exhibitor");
    return navigate("/attendee");
  };
  const close = () => setOpen(false);
  return (
    <header className="navbar">
      <div className="container">
        <Link to="/" className="logo" onClick={close}>
          Event<span>Sphere</span>
        </Link>
        <button
          className="nav-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? "✕" : "☰"}
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          <Link to="/" onClick={close}>
            Home
          </Link>
          <Link to="/expos" onClick={close}>
            Expos
          </Link>
          <Link to="/exhibitors" onClick={close}>
            Exhibitors
          </Link>
          {user ? (
            <>
              <button
                className="btn"
                onClick={() => {
                  close();
                  goDashboard();
                }}
              >
                Dashboard
              </button>
              <span className="nav-user">Hi, {user.name}</span>
              <button
                className="btn-outline"
                onClick={() => {
                  close();
                  logout();
                  navigate("/");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={close}>
                Login
              </Link>
              <Link to="/register" className="btn" onClick={close}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
