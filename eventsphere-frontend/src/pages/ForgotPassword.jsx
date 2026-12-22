import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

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
    <div className="container fp-wrap">
      <div className="fp-card">
        <div className="fp-side">
          <h2>
            Event<span>Sphere</span>
          </h2>
          <p>Forgot Password</p>
        </div>
        <div className="fp-main">
          <h2>
            Forgot <span>Password</span>
          </h2>
          <p className="muted">
            Enter your registered email. We will send you a password reset link.
          </p>
          {err && <div className="alert">{err}</div>}
          {msg && <div className="fp-success">{msg}</div>}
          <form onSubmit={submitEmail} className="fb-form fp-form">
            <div>
              <label>Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button className="te-btn ex-full" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
          <p className="muted fp-link">
            Remember password? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
