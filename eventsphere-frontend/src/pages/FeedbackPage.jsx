import { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
export default function FeedbackPage() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [expos, setExpos] = useState([]);
  const [form, setForm] = useState({
    expoId: "",
    type: "feedback",
    subject: "",
    message: "",
    rating: 5,
  });
  const [toast, setToast] = useState({ msg: "", type: "" });
  const show = (msg, type = "") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 4000);
  };
  const load = async () => {
    try {
      const r = await api.get("/feedback/my");
      setList(r.data.feedback || []);
      const e = await api.get("/registrations/my");
      const fromReg = (e.data.registrations || [])
        .map((x) => x.expo)
        .filter(Boolean);
      let fromApp = [];
      try {
        const a = await api.get("/applications/my");
        fromApp = (a.data.applications || [])
          .filter((x) => x.status === "approved")
          .map((x) => x.expo)
          .filter(Boolean);
      } catch {}
      const merged = [...fromReg, ...fromApp];
      const uniq = [];
      merged.forEach((x) => {
        if (!uniq.find((y) => y._id === x._id)) uniq.push(x);
      });
      setExpos(uniq);
    } catch {}
  };
  useEffect(() => {
    load();
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/expos/${form.expoId}/feedback`, {
        type: form.type,
        subject: form.subject,
        message: form.message,
        rating: Number(form.rating),
      });
      show("Feedback submitted successfully.");
      setForm({
        expoId: "",
        type: "feedback",
        subject: "",
        message: "",
        rating: 5,
      });
      load();
    } catch (err) {
      show(err.response?.data?.message || "Submit failed", "error");
      setForm({
        expoId: "",
        type: "feedback",
        subject: "",
        message: "",
        rating: 5,
      });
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
  const lbl = {
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 6,
    display: "block",
    color: "#334155",
  };
  if (!user)
    return <div className="container section">Please login first.</div>;
  return (
    <div className="container section">
      <Toast msg={toast.msg} type={toast.type} />
      <div
        style={{
          background: "linear-gradient(120deg,#0f172a,#b45309)",
          color: "#fff",
          borderRadius: 18,
          padding: 24,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 26, color: "#fff" }}>
          My Feedback / Issues
        </h2>
        <p style={{ color: "#e2e8f0", margin: "6px 0 0", fontSize: 14 }}>
          Total: {list.length} • Expos: {expos.length}
        </p>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.2fr",
          gap: 16,
          marginTop: 16,
          alignItems: "start",
        }}
      >
        <div className="box" style={{ borderTop: "4px solid #f59e0b" }}>
          <h3>✍️ Submit Feedback</h3>
          <form onSubmit={submit} style={{ marginTop: 12 }}>
            <div>
              <label style={lbl}>Expo</label>
              <select
                style={inp}
                value={form.expoId}
                onChange={(e) => setForm({ ...form, expoId: e.target.value })}
                required
              >
                <option value="">Select Expo</option>
                {expos.map((x) => (
                  <option key={x._id} value={x._id}>
                    {x.title}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ marginTop: 12 }}>
              <label style={lbl}>Type</label>
              <select
                style={inp}
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="feedback">Feedback</option>
                <option value="issue">Issue</option>
              </select>
            </div>
            <div style={{ marginTop: 12 }}>
              <label style={lbl}>Subject</label>
              <input
                style={inp}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
              />
            </div>
            <div style={{ marginTop: 12 }}>
              <label style={lbl}>Message</label>
              <textarea
                style={{ ...inp, minHeight: 90 }}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>
            <div style={{ marginTop: 12 }}>
              <label style={lbl}>Rating (1-5)</label>
              <input
                style={inp}
                type="number"
                min="1"
                max="5"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
              />
              <p className="muted" style={{ fontSize: 13, margin: "6px 0 0" }}>
                {"⭐".repeat(Number(form.rating) || 0)}
              </p>
            </div>
            <button
              className="btn"
              style={{ width: "100%", padding: 12, marginTop: 14 }}
            >
              Submit Feedback
            </button>
          </form>
        </div>
        <div className="box">
          <h3>📋 History ({list.length})</h3>
          {list.map((f) => (
            <div
              key={f._id}
              style={{ padding: "12px 0", borderBottom: "1px solid #eee" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <b>{f.subject}</b>
                <span className="badge">
                  {f.status} • {f.type}
                </span>
              </div>
              <p
                className="muted"
                style={{ fontSize: 13, lineHeight: 1.6, margin: "6px 0 0" }}
              >
                {f.message}
              </p>
              {f.rating ? (
                <p style={{ margin: "6px 0 0", fontSize: 13 }}>
                  {"⭐".repeat(Number(f.rating) || 0)} ({f.rating}/5)
                </p>
              ) : null}
              {f.adminResponse && (
                <div
                  style={{
                    background: "#fff7ed",
                    border: "1px solid #fed7aa",
                    padding: 10,
                    borderRadius: 10,
                    marginTop: 8,
                    fontSize: 13,
                  }}
                >
                  <b>Admin Reply:</b> {f.adminResponse}
                </div>
              )}
            </div>
          ))}
          {list.length === 0 && (
            <div
              style={{
                background: "#f8fafc",
                padding: 14,
                borderRadius: 12,
                marginTop: 8,
              }}
            >
              <b>No feedback yet</b>
              <p className="muted" style={{ fontSize: 13, margin: "6px 0 0" }}>
                Left side se pehla Feedback bhejo — wo yahan History me aa
                jayega.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
