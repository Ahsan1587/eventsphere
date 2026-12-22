import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "attendee",
  });
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [showPass, setShowPass] = useState(false);
  const { register, logout } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    logout();
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");
    try {
      await register(form);
      setOk("Account created successfully. Please login to continue.");
      setTimeout(() => navigate("/login"), 1000);
    } catch (ex) {
      setErr(ex.response?.data?.message || "Register failed");
    }
  };
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-side">
          <h2>
            Join Event<span>Sphere</span>
          </h2>
          <p>Discover Expos, Meet Exhibitors, Grow Your Business.</p>
          <div className="auth-tags">
            <span>Attendee</span>
            <span>Exhibitor</span>
            <span>Organizer</span>
          </div>
        </div>
        <form onSubmit={submit} className="auth-form">
          <h2>
            Create <span>Account</span>
          </h2>
          {err && <div className="alert">{err}</div>}
          {ok && <div className="success">{ok}</div>}
          <div>
            <label>Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <label>Email</label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <label>Password (min 8 chars)</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ paddingRight: 44 }}
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="auth-eye"
                title={showPass ? "Hide Password" : "Show Password"}
              >
                {showPass ? "🙈" : "👁"}
              </button>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label>Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <label>Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="attendee">Attendee</option>
              <option value="exhibitor">Exhibitor</option>
              <option value="organizer">Organizer</option>
            </select>
          </div>
          <button className="auth-btn">Register</button>
          <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
            Already have account?{" "}
            <Link to="/login" className="auth-link">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
