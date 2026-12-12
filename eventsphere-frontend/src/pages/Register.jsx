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
  const inp = {
    width: "100%",
    padding: "12px 13px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    fontSize: 14,
    background: "#f8fafc",
    outline: "none",
  };
  const lbl = {
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 6,
    display: "block",
    color: "#334155",
  };
  return (
    <div
      className="container"
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "30px 0",
      }}
    >
      <div
        style={{
          display: "flex",
          maxWidth: 820,
          width: "100%",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 20px 40px rgba(0,0,0,.12)",
          background: "#fff",
        }}
      >
        <div
          style={{
            flex: "1 1 340px",
            background: "linear-gradient(160deg,#0f172a,#b45309)",
            color: "#fff",
            padding: 28,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <h2 style={{ margin: "0 0 8px", fontSize: 26, color: "#fff" }}>
            Join <span style={{ color: "#fff" }}>Event</span>
            <span style={{ color: "#f59e0b" }}>Sphere</span>
          </h2>

          <div
            style={{ marginTop: 18, display: "flex", gap: 8, flexWrap: "wrap" }}
          >
            <span
              style={{
                background: "rgba(255,255,255,.15)",
                padding: "6px 10px",
                borderRadius: 20,
                fontSize: 12,
              }}
            >
              Attendee
            </span>
            <span
              style={{
                background: "rgba(255,255,255,.15)",
                padding: "6px 10px",
                borderRadius: 20,
                fontSize: 12,
              }}
            >
              Exhibitor
            </span>
            <span
              style={{
                background: "rgba(255,255,255,.15)",
                padding: "6px 10px",
                borderRadius: 20,
                fontSize: 12,
              }}
            >
              Organizer
            </span>
          </div>
        </div>
        <form onSubmit={submit} style={{ flex: "1 1 360px", padding: 28 }}>
          <h2 style={{ margin: "0 0 6px" }}>Create Account</h2>

          {err && <div className="alert">{err}</div>}
          {ok && <div className="success">{ok}</div>}
          <div>
            <label style={lbl}>Full Name</label>
            <input
              style={inp}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={lbl}>Email</label>
            <input
              style={inp}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={lbl}>Password (min 8 chars)</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ ...inp, paddingRight: 44 }}
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: "absolute",
                  right: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  fontSize: 18,
                }}
                title={showPass ? "Hide Password" : "Show Password"}
              >
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={lbl}>Phone</label>
            <input
              style={inp}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={lbl}>Role</label>
            <select
              style={inp}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="attendee">Attendee</option>
              <option value="exhibitor">Exhibitor</option>
              <option value="organizer">Organizer</option>
            </select>
          </div>
          <button
            className="btn"
            style={{ width: "100%", padding: 12, marginTop: 18 }}
          >
            Register
          </button>
          <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
            Already have account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
