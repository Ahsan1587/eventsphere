import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const goDashboard = () => {
    if (!user) return navigate("/login");
    if (user.role === "admin") return navigate("/admin");
    if (user.role === "organizer") return navigate("/organizer");
    if (user.role === "exhibitor") return navigate("/exhibitor");
    return navigate("/attendee");
  };
  return <header className="navbar"><div className="container">
    <Link to="/" className="logo">Event<span>Sphere</span></Link>
    <nav className="nav-links">
      <Link to="/">Home</Link><Link to="/expos">Expos</Link><Link to="/exhibitors">Exhibitors</Link>
      {user ? <><button className="btn" onClick={goDashboard}>Dashboard</button><span>Hi, {user.name}</span><button className="btn-outline" onClick={() => { logout(); navigate("/"); }}>Logout</button></> : <><Link to="/login">Login</Link><Link to="/register" className="btn">Register</Link></>}
    </nav>
  </div></header>;
}
