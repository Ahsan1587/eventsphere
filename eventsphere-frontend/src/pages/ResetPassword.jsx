import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const submitReset = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    if (!resetToken) {
      setErr("Invalid or expired reset link. Please request a new link.");
      return;
    }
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
    <div className="container fp-wrap">
      <div className="fp-card">
        <div className="fp-side">
          <h2>
            Event<span>Sphere</span>
          </h2>
          <p>Reset Password</p>
        </div>
        <div className="fp-main">
          <h2>
            Reset <span>Password</span>
          </h2>
          {err && <div className="alert">{err}</div>}
          {msg && <div className="fp-success">{msg}</div>}
          <form onSubmit={submitReset} className="fb-form fp-form">
            <div>
              <label>New Password</label>
              <div className="fp-pass">
                <input
                  type={showPass ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  title={showPass ? "Hide Password" : "Show Password"}
                >
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>
            <div>
              <label>Confirm Password</label>
              <input
                type={showPass ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button className="te-btn ex-full">Reset Password</button>
          </form>
          <p className="muted fp-link">
            Remember password? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
