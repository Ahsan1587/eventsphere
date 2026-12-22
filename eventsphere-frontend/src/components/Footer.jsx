import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo">
            Event<span>Sphere</span>
          </div>
          <p>
            Pakistan's expo & trade-show management platform. Expos dekho,
            Exhibitor bano, Booth book karo — sab ek jagah.
          </p>
        </div>
        <div>
          <h4>Useful Links</h4>
          <Link to="/">Home</Link>
          <Link to="/expos">Expos</Link>
          <Link to="/exhibitors">Exhibitors</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/forgot-password">Forgot Password</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <p>Aptech Shahrah-e-Faisal</p>
          <p>Karachi, Pakistan</p>
          <p>EventSphere Management</p>
        </div>
      </div>
      <div className="footer-bottom">
        © 2026 EventSphere Management • Aptech eProject • Expo & Trade Show
        Management System
      </div>
    </footer>
  );
}
