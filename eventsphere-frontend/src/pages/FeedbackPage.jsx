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
  if (!user)
    return <div className="container section">Please login first.</div>;
  return (
    <div>
      <Toast msg={toast.msg} type={toast.type} />
      <section className="page-hero">
        <div className="container">
          <h1>
            My <span>Feedback</span> / Issues
          </h1>
          <p>
            Total: {list.length} • Expos: {expos.length}
          </p>
        </div>
      </section>
      <section className="te-section">
        <div className="container">
          <div className="fb-layout">
            <div className="fb-card">
              <div className="fb-card-head">
                <h3>✍ Submit Feedback</h3>
              </div>
              <form onSubmit={submit} className="fb-form">
                <div>
                  <label>Expo</label>
                  <select
                    value={form.expoId}
                    onChange={(e) =>
                      setForm({ ...form, expoId: e.target.value })
                    }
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
                <div>
                  <label>Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="feedback">Feedback</option>
                    <option value="issue">Issue</option>
                  </select>
                </div>
                <div>
                  <label>Subject</label>
                  <input
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Message</label>
                  <textarea
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Rating (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={form.rating}
                    onChange={(e) =>
                      setForm({ ...form, rating: e.target.value })
                    }
                  />
                  <p className="fb-stars">
                    {"⭐".repeat(Number(form.rating) || 0)}
                  </p>
                </div>
                <button className="te-btn fb-submit">Submit Feedback</button>
              </form>
            </div>
            <div className="fb-card">
              <div className="fb-card-head">
                <h3>📋 History</h3>
                <span className="msg-count">{list.length}</span>
              </div>
              <div className="fb-history">
                {list.map((f) => (
                  <div key={f._id} className="fb-item">
                    <div className="fb-item-top">
                      <b>{f.subject}</b>
                      <span className="badge">
                        {f.status} • {f.type}
                      </span>
                    </div>
                    <p className="muted fb-msg">{f.message}</p>
                    {f.rating ? (
                      <p className="fb-rating">
                        {"⭐".repeat(Number(f.rating) || 0)} ({f.rating}/5)
                      </p>
                    ) : null}
                    {f.adminResponse && (
                      <div className="fb-reply">
                        <b>Admin Reply:</b> {f.adminResponse}
                      </div>
                    )}
                  </div>
                ))}
                {list.length === 0 && (
                  <div className="page-empty" style={{ textAlign: "left" }}>
                    <b>No feedback yet</b>
                    <p className="muted">
                      Left side se pehla Feedback bhejo — wo yahan History me aa
                      jayega.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
