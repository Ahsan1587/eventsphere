import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import Toast from "../../components/Toast";
export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [expos, setExpos] = useState([]);
  const [apps, setApps] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [toast, setToast] = useState({ msg: "", type: "" });
  const [reply, setReply] = useState({});
  const [showSection, setShowSection] = useState("users");
  const show = (msg, type = "") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 4000);
  };
  const load = async () => {
    try {
      const s = await api.get("/admin/dashboard");
      setStats(s.data.stats || s.data || null);
    } catch {}
    try {
      const u = await api.get("/admin/users");
      setUsers(u.data.users || u.data || []);
    } catch {}
    try {
      const e = await api.get("/expos");
      const list = e.data.expos || e.data || [];
      setExpos(list);
      const allApps = [];
      for (const ex of list) {
        try {
          const r = await api.get(`/applications/expo/${ex._id}`);
          (r.data.applications || []).forEach((a) =>
            allApps.push({ ...a, expoTitle: ex.title }),
          );
        } catch {}
      }
      setApps(allApps);
      let allFb = [];
      for (const ex of list) {
        try {
          const r = await api.get(`/feedback/${ex._id}`);
          (r.data.feedback || []).forEach((f) =>
            allFb.push({
              ...f,
              expoTitle: typeof f.expo === "object" ? f.expo.title : ex.title,
            }),
          );
        } catch {}
      }
      if (!allFb.length) {
        for (const ex of list) {
          try {
            const r = await api.get(`/feedback/expo/${ex._id}`);
            (r.data.feedback || []).forEach((f) =>
              allFb.push({
                ...f,
                expoTitle: typeof f.expo === "object" ? f.expo.title : ex.title,
              }),
            );
          } catch {}
        }
      }
      if (!allFb.length) {
        try {
          const r = await api.get("/feedback/all");
          const fbList = r.data.feedback || [];
          allFb = fbList.map((f) => ({
            ...f,
            expoTitle: typeof f.expo === "object" ? f.expo.title : "",
          }));
        } catch {}
      }
      if (!allFb.length) {
        try {
          const r = await api.get("/feedback");
          const fbList = r.data.feedback || [];
          allFb = fbList.map((f) => ({
            ...f,
            expoTitle: typeof f.expo === "object" ? f.expo.title : "",
          }));
        } catch {}
      }
      setFeedback(allFb);
    } catch {}
  };
  useEffect(() => {
    load();
  }, []);
  const toggleUser = async (id, active) => {
    try {
      await api.patch(`/admin/users/${id}`, { isActive: !active });
      show(active ? "User deactivated" : "User activated");
      load();
    } catch (err) {
      show(err.response?.data?.message || "Update failed", "error");
    }
  };
  const respondFeedback = async (fbId) => {
    const text = reply[fbId];
    if (!text || !text.trim())
      return show("Please write a response first.", "error");
    try {
      await api.patch(`/feedback/${fbId}`, {
        status: "resolved",
        adminResponse: text.trim(),
      });
      show("Response sent successfully.");
      load();
    } catch (err) {
      try {
        await api.patch(`/feedback/${fbId}/respond`, {
          adminResponse: text.trim(),
        });
        show("Response sent successfully.");
        load();
      } catch (e2) {
        show(e2.response?.data?.message || "Respond failed", "error");
      }
    }
  };
  const inp = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    fontSize: 14,
    background: "#f8fafc",
    outline: "none",
  };
  const menu = [
    { key: "users", label: "All Users", icon: "👥", count: users.length },
    { key: "expos", label: "All Expos", icon: "🎪", count: expos.length },
    { key: "apps", label: "Applications", icon: "📋", count: apps.length },
    { key: "feedback", label: "Feedback", icon: "💬", count: feedback.length },
  ];
  return (
    <div className="admin-shell">
      <Toast msg={toast.msg} type={toast.type} />
      <aside className="admin-sidebar">
        <div className="admin-brand">
          Event<span>Sphere</span>
        </div>
        <p className="admin-menu-title">MENU</p>
        {menu.map((m) => (
          <button
            key={m.key}
            className={
              showSection === m.key ? "admin-link active" : "admin-link"
            }
            onClick={() => setShowSection(m.key)}
          >
            <span>
              {m.icon} {m.label}
            </span>
            <span className="admin-count">{m.count}</span>
          </button>
        ))}
        <button className="admin-link" onClick={load}>
          <span>🔄 Refresh Data</span>
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <h2>Admin Dashboard</h2>
            <p className="muted">Home / Dashboard / {showSection}</p>
          </div>
          <span className="admin-badge">Admin View — Read Only</span>
        </div>
        <div className="admin-stats">
          <div
            className="admin-stat purple"
            onClick={() => setShowSection("users")}
          >
            <b>{stats?.totalUsers || users.length || 0}</b>
            <p>Total Users</p>
          </div>
          <div
            className="admin-stat blue"
            onClick={() => setShowSection("expos")}
          >
            <b>{stats?.totalExpos || expos.length || 0}</b>
            <p>Total Expos</p>
          </div>
          <div
            className="admin-stat orange"
            onClick={() => setShowSection("apps")}
          >
            <b>{apps.length || stats?.totalApplications || 0}</b>
            <p>Applications</p>
          </div>
          <div
            className="admin-stat red"
            onClick={() => setShowSection("feedback")}
          >
            <b>{feedback.length || 0}</b>
            <p>Feedback</p>
          </div>
        </div>
        {showSection === "users" && (
          <div className="admin-card">
            <h3>All Users ({users.length})</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="table" style={{ minWidth: 600 }}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Active</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <b>{u.name}</b>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className="badge">{u.role}</span>
                      </td>
                      <td>{u.isActive !== false ? "✅ Yes" : "❌ No"}</td>
                      <td>
                        <button
                          className={
                            u.isActive !== false ? "btn-danger" : "btn"
                          }
                          style={{ padding: "7px 12px", fontSize: 13 }}
                          onClick={() =>
                            toggleUser(u._id, u.isActive !== false)
                          }
                        >
                          {u.isActive !== false ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && <p className="muted">No users found.</p>}
          </div>
        )}
        {showSection === "apps" && (
          <div className="admin-card">
            <h3>All Applications ({apps.length})</h3>
            <button
              className="btn-dark"
              onClick={load}
              style={{ marginBottom: 10 }}
            >
              Refresh Applications
            </button>
            {apps.map((a) => (
              <div key={a._id} className="admin-row">
                <span>
                  <b>{a.companyName}</b> — {a.expoTitle || a.expo?.title}
                  <br />
                  <small className="muted">
                    {a.exhibitor?.name || a.contactName} — {a.contactEmail} —{" "}
                    {a.description}
                  </small>
                </span>
                <span className="badge">{a.status}</span>
              </div>
            ))}
            {apps.length === 0 && <p className="muted">No applications yet.</p>}
          </div>
        )}
        {showSection === "feedback" && (
          <div className="admin-card">
            <h3>All Feedback / Issues ({feedback.length})</h3>
            <button
              className="btn-dark"
              onClick={load}
              style={{ marginBottom: 10 }}
            >
              Refresh Feedback
            </button>
            {feedback.map((f) => (
              <div
                key={f._id}
                style={{ padding: "14px 0", borderBottom: "1px solid #eee" }}
              >
                <b>{f.subject}</b> — {f.type} —{" "}
                <span className="badge">{f.status}</span> —{" "}
                {f.expoTitle || f.expo?.title}
                <br />
                <small className="muted">
                  {f.user?.name} ({f.user?.email}) — Rating: {f.rating ?? "-"} —{" "}
                  {f.message}
                </small>
                {f.adminResponse && (
                  <>
                    <br />
                    <small>
                      <b>Admin Reply:</b> {f.adminResponse}
                    </small>
                  </>
                )}
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <input
                    style={{ ...inp, flex: 1, minWidth: 200 }}
                    value={reply[f._id] || ""}
                    onChange={(e) =>
                      setReply({ ...reply, [f._id]: e.target.value })
                    }
                  />
                  <button
                    className="btn"
                    onClick={() => respondFeedback(f._id)}
                  >
                    Respond & Resolve
                  </button>
                </div>
              </div>
            ))}
            {feedback.length === 0 && <p className="muted">No feedback yet.</p>}
          </div>
        )}
        {showSection === "expos" && (
          <div className="admin-card">
            <h3>All Expos ({expos.length})</h3>
            {expos.map((e) => (
              <div key={e._id} className="admin-row">
                <span
                  style={{ display: "flex", gap: 12, alignItems: "center" }}
                >
                  {e.bannerImage && (
                    <img
                      src={e.bannerImage}
                      style={{
                        width: 90,
                        height: 55,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                      alt=""
                    />
                  )}
                  <span>
                    <b>{e.title}</b> — <span className="badge">{e.status}</span>
                    <br />
                    <small className="muted">
                      {e.location} — {e.category}
                    </small>
                  </span>
                </span>
                <Link to={`/expos/${e._id}`} className="btn-dark">
                  View →
                </Link>
              </div>
            ))}
            {expos.length === 0 && <p className="muted">No expos yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
