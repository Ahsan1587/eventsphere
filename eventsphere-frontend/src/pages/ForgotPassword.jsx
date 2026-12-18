import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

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
    try {
      const r = await api.post("/auth/forgot-password", { email });
      const token = r.data.resetToken;
      if (!token) {
        setErr("Email not found. Please check your email.");
        return;
      }
      setResetToken(token);
      setMsg("Email verified. Now set your new password.");
    } catch (ex) {
      setErr(ex.response?.data?.message || "Forgot password failed");
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    if (newPassword.length < 8) {
      setErr("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr("New password and confirm password do not match");
      return;
    }
    try {
      await api.post("/auth/reset-password", { resetToken, newPassword });
      setMsg("Password reset successfully. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (ex) {
      setErr(ex.response?.data?.message || "Reset password failed");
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

          {!resetToken ? (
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
              >
                Verify Email
              </button>
            </form>
          ) : (
            <form onSubmit={submitReset}>
              <div>
                <label style={lbl}>New Password</label>
                <div style={{ position: "relative" }}>
                  <input
                    style={{ ...inp, paddingRight: 44 }}
                    type={showPass ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                    {showPass ? "🙈" : "👁"}
                  </button>
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <label style={lbl}>Confirm Password</label>
                <input
                  style={inp}
                  type={showPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <button
                className="btn"
                style={{ width: "100%", padding: 12, marginTop: 18 }}
              >
                Reset Password
              </button>
            </form>
          )}

          <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
            Remember password? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
