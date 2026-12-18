import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const d = await login(email, password);
      const role = d.user.role;
      if (role === "admin") navigate("/admin");
      else if (role === "organizer") navigate("/organizer");
      else if (role === "exhibitor") navigate("/exhibitor");
      else navigate("/attendee");
    } catch (ex) {
      setErr(ex.response?.data?.message || "Login failed");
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
            <span style={{ color: "#fff" }}>Event</span>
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
              Admin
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
              Attendee
            </span>
          </div>
        </div>
        <form onSubmit={submit} style={{ flex: "1 1 360px", padding: 28 }}>
          <h2 style={{ margin: "0 0 6px" }}>Welcome Back</h2>

          {err && <div className="alert">{err}</div>}
          <div>
            <label style={lbl}>Email</label>
            <input
              style={inp}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div style={{ marginTop: 14 }}>
            <label style={lbl}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ ...inp, paddingRight: 44 }}
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
          <p style={{ marginTop: 10, textAlign: "right" }}>
            <Link to="/forgot-password">Forgot Password?</Link>
          </p>
          <button
            className="btn"
            style={{ width: "100%", padding: 12, marginTop: 18 }}
          >
            Login
          </button>
          <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
            No account? <Link to="/register">Register here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
