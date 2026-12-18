import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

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

  const submitEmail = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    setLoading(true);
    try {
      const r = await api.post("/auth/forgot-password", { email });
      setMsg(
        r.data.message || "If this email exists, reset link has been sent",
      );
    } catch (ex) {
      setErr(ex.response?.data?.message || "Forgot password failed");
    } finally {
      setLoading(false);
    }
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
          <p style={{ color: "#e2e8f0", margin: 0 }}>Forgot Password</p>
        </div>

        <div style={{ flex: "1 1 360px", padding: 28 }}>
          <h2 style={{ margin: "0 0 6px" }}>Forgot Password</h2>
          <p className="muted" style={{ marginTop: 0 }}>
            Enter your registered email. We will send you a password reset link.
          </p>
          {err && <div className="alert">{err}</div>}
          {msg && (
            <div
              style={{
                background: "#16a34a",
                color: "#fff",
                padding: "10px 12px",
                borderRadius: 10,
                marginBottom: 12,
                fontSize: 14,
              }}
            >
              {msg}
            </div>
          )}

          <form onSubmit={submitEmail}>
            <div>
              <label style={lbl}>Email</label>
              <input
                style={inp}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button
              className="btn"
              style={{ width: "100%", padding: 12, marginTop: 18 }}
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
            Remember password? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
