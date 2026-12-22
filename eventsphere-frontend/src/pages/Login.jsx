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
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-side">
          <h2>
            Event<span>Sphere</span>
          </h2>
          <p>Discover Expos, Meet Exhibitors, Grow Your Business.</p>
          <div className="auth-tags">
            <span>Admin</span>
            <span>Organizer</span>
            <span>Exhibitor</span>
            <span>Attendee</span>
          </div>
        </div>
        <form onSubmit={submit} className="auth-form">
          <h2>
            Welcome <span>Back</span>
          </h2>
          {err && <div className="alert">{err}</div>}
          <div>
            <label>Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div style={{ marginTop: 14 }}>
            <label>Password</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ paddingRight: 44 }}
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
          <p style={{ marginTop: 10, textAlign: "right" }}>
            <Link to="/forgot-password" className="auth-link">
              Forgot Password?
            </Link>
          </p>
          <button className="auth-btn">Login</button>
          <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
            No account?{" "}
            <Link to="/register" className="auth-link">
              Register here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
