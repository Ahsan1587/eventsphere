import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
export default function OrganizerDashboard() {
  const { user } = useAuth();
  const [expos, setExpos] = useState([]);
  const [selectedExpo, setSelectedExpo] = useState("");
  const [speakersList, setSpeakersList] = useState([]);
  const [apps, setApps] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    startDate: "",
    endDate: "",
    category: "Technology",
    bannerImage: "",
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [booth, setBooth] = useState({
    boothNumber: "",
    size: "medium",
    location: "",
    price: "",
  });
  const [session, setSession] = useState({
    title: "",
    description: "",
    type: "workshop",
    startTime: "",
    endTime: "",
    capacity: "",
    speakerId: "",
    location: "",
  });
  const [speaker, setSpeaker] = useState({
    name: "",
    expertise: "",
    bio: "",
    email: "",
  });
  const [toast, setToast] = useState({ msg: "", type: "" });
  const show = (msg, type = "") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 4000);
  };
  const load = async () => {
    try {
      const r = await api.get("/expos/my");
      const list = r.data.expos || [];
      setExpos(list);
      if (list.length && !selectedExpo) setSelectedExpo(list[0]._id);
    } catch {}
  };
  useEffect(() => {
    load();
  }, []);
  const loadSpeakers = async () => {
    if (!selectedExpo) return;
    try {
      const r = await api.get(`/speakers/expo/${selectedExpo}`);
      setSpeakersList(r.data.speakers || []);
    } catch {}
  };
  const loadApps = async () => {
    try {
      if (!expos.length) {
        setApps([]);
        return;
      }
      const all = [];
      for (const ex of expos) {
        try {
          const r = await api.get(`/applications/expo/${ex._id}`);
          (r.data.applications || []).forEach((a) =>
            all.push({ ...a, expoTitle: ex.title }),
          );
        } catch {}
      }
      setApps(all);
    } catch {
      setApps([]);
    }
  };
  useEffect(() => {
    loadSpeakers();
    loadApps();
  }, [selectedExpo, expos]);
  const onBannerFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBannerFile(file);
    setBannerPreview(URL.createObjectURL(file));
    setForm((prev) => ({ ...prev, bannerImage: "" }));
  };
  const create = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.bannerImage) delete payload.bannerImage;
      const created = await api.post("/expos", payload);
      const newId = created.data.expo?._id;
      if (bannerFile && newId) {
        const fd = new FormData();
        fd.append("banner", bannerFile);
        try {
          await api.post(`/expos/${newId}/banner`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          show("Expo created and banner uploaded successfully.");
        } catch (upErr) {
          show(
            "Expo created, but banner upload failed. Cloudinary keys check karein ya Image Link use karein.",
            "error",
          );
        }
      } else {
        show("Expo created successfully.");
      }
      setForm({
        title: "",
        description: "",
        location: "",
        startDate: "",
        endDate: "",
        category: "Technology",
        bannerImage: "",
      });
      setBannerFile(null);
      setBannerPreview("");
      await load();
    } catch (er) {
      show(er.response?.data?.message || "Create failed", "error");
    }
  };
  const setStatus = async (id, status) => {
    try {
      await api.patch(`/expos/${id}`, { status });
      show(`Expo ${status} successfully.`);
      load();
    } catch (er) {
      show(er.response?.data?.message || "Update failed", "error");
    }
  };
  const addSpeaker = async (e) => {
    e.preventDefault();
    if (!selectedExpo) return show("Please select an expo first.", "error");
    try {
      await api.post(`/speakers/expo/${selectedExpo}`, {
        name: speaker.name,
        bio: speaker.bio,
        expertise: speaker.expertise,
        email: speaker.email || "",
      });
      show("Speaker added successfully.");
      setSpeaker({ name: "", expertise: "", bio: "", email: "" });
      loadSpeakers();
    } catch (er) {
      show(er.response?.data?.message || "Speaker add failed", "error");
    }
  };
  const addSession = async (e) => {
    e.preventDefault();
    if (!selectedExpo) return show("Please select an expo first.", "error");
    try {
      const payload = {
        title: session.title,
        description: session.description,
        type: session.type,
        startTime: session.startTime,
        endTime: session.endTime,
        capacity: session.capacity ? Number(session.capacity) : 50,
        location: session.location || "",
      };
      if (session.speakerId) payload.speaker = session.speakerId;
      await api.post(`/sessions/expo/${selectedExpo}`, payload);
      show("Session added successfully.");
      setSession({
        title: "",
        description: "",
        type: "workshop",
        startTime: "",
        endTime: "",
        capacity: "",
        speakerId: "",
        location: "",
      });
    } catch (er) {
      show(er.response?.data?.message || "Session add failed", "error");
    }
  };
  const addBooth = async (e) => {
    e.preventDefault();
    if (!selectedExpo) return show("Please select an expo first.", "error");
    try {
      await api.post(`/booths/expo/${selectedExpo}`, {
        boothNumber: booth.boothNumber,
        size: booth.size,
        location: booth.location,
        price: booth.price ? Number(booth.price) : 0,
      });
      show("Booth added successfully.");
      setBooth({ boothNumber: "", size: "medium", location: "", price: "" });
    } catch (er) {
      show(er.response?.data?.message || "Booth add failed", "error");
    }
  };
  const review = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/review`, { status });
      show(`Application ${status} successfully.`);
      loadApps();
    } catch (er) {
      show(er.response?.data?.message || "Review failed", "error");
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
  const grid2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 };
  const pendingApps = apps.filter((a) => a.status === "pending").length;
  return (
    <div className="container section">
      <Toast msg={toast.msg} type={toast.type} />
      <div
        style={{
          background: "linear-gradient(120deg,#0f172a,#b45309)",
          color: "#fff",
          borderRadius: 18,
          padding: 24,
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 26 }}>Organizer Dashboard</h2>
          <p style={{ color: "#e2e8f0", margin: "6px 0 0" }}>
            Welcome, {user?.name} • Apne Expos manage karo
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div
            style={{
              background: "rgba(255,255,255,.15)",
              padding: "10px 16px",
              borderRadius: 12,
              textAlign: "center",
            }}
          >
            <b style={{ fontSize: 20 }}>🎪 {expos.length}</b>
            <br />
            <small>My Expos</small>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,.15)",
              padding: "10px 16px",
              borderRadius: 12,
              textAlign: "center",
            }}
          >
            <b style={{ fontSize: 20 }}>📋 {apps.length}</b>
            <br />
            <small>Applications • Pending: {pendingApps}</small>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,.15)",
              padding: "10px 16px",
              borderRadius: 12,
              textAlign: "center",
            }}
          >
            <b style={{ fontSize: 20 }}>🎤 {speakersList.length}</b>
            <br />
            <small>Speakers</small>
          </div>
        </div>
      </div>
      <div className="dash" style={{ marginTop: 16 }}>
        <div className="sidebar">
          <Link to="/organizer" className="active">
            My Expos
          </Link>
          <Link to="/expos">All Expos</Link>
          <Link to="/messages">Messages</Link>
        </div>
        <div>
          <div className="box" style={{ borderTop: "4px solid #f59e0b" }}>
            <h3>✨ Create New Expo</h3>
            <form onSubmit={create} style={{ marginTop: 12 }}>
              <div>
                <label style={lbl}>Title *</label>
                <input
                  style={inp}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Description *</label>
                <textarea
                  style={{ ...inp, minHeight: 80 }}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                />
              </div>
              <div style={{ ...grid2, marginTop: 12 }}>
                <div>
                  <label style={lbl}>Location *</label>
                  <input
                    style={inp}
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Category *</label>
                  <select
                    style={inp}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option>Technology</option>
                    <option>Fashion</option>
                    <option>Food</option>
                    <option>Education</option>
                    <option>Business</option>
                    <option>Health</option>
                    <option> Real Estate</option>
                    <option> Automobile</option>
                    <option> Travel & Tourism</option>
                    <option> Energy</option>
                    <option> Gaming</option>
                    <option> Art & Culture</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Start Date *</label>
                  <input
                    style={inp}
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>End Date *</label>
                  <input
                    style={inp}
                    type="date"
                    value={form.endDate}
                    onChange={(e) =>
                      setForm({ ...form, endDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div
                style={{
                  marginTop: 12,
                  background: "#f8fafc",
                  padding: 14,
                  borderRadius: 12,
                }}
              >
                <label style={lbl}>
                  Banner Image — Upload from Computer (Cloudinary)
                </label>
                <input type="file" accept="image/*" onChange={onBannerFile} />
                {(bannerPreview || form.bannerImage) && (
                  <img
                    src={bannerPreview || form.bannerImage}
                    alt="preview"
                    style={{
                      width: "100%",
                      height: 180,
                      objectFit: "cover",
                      borderRadius: 10,
                      marginTop: 10,
                    }}
                  />
                )}
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Ya Banner Image Link</label>
                <input
                  style={inp}
                  value={form.bannerImage}
                  onChange={(e) => {
                    setForm({ ...form, bannerImage: e.target.value });
                    setBannerFile(null);
                    setBannerPreview("");
                  }}
                />
              </div>
              <button
                className="btn"
                style={{ marginTop: 14, width: "100%", padding: 12 }}
              >
                Create Expo
              </button>
            </form>
          </div>
          <div className="box" style={{ borderTop: "4px solid #3b82f6" }}>
            <h3>📋 My Expos ({expos.length})</h3>
            <div style={{ marginTop: 12 }}>
              <label style={lbl}>
                Select Expo — Speaker / Session / Booth isi ke liye add hoga
              </label>
              <select
                style={inp}
                value={selectedExpo}
                onChange={(e) => setSelectedExpo(e.target.value)}
              >
                {expos.map((e) => (
                  <option key={e._id} value={e._id}>
                    {e.title} - {e.status}
                  </option>
                ))}
              </select>
            </div>
            {expos.map((e) => (
              <div
                key={e._id}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <span
                  style={{ display: "flex", gap: 12, alignItems: "center" }}
                >
                  {e.bannerImage && (
                    <img
                      src={e.bannerImage}
                      style={{
                        width: 100,
                        height: 60,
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
                      {e.location} • {e.category}
                    </small>
                  </span>
                </span>
                <span
                  className="expo-actions"
                  style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                >
                  <Link to={`/expos/${e._id}`} className="btn-dark">
                    View →
                  </Link>
                  {e.status !== "published" ? (
                    <button
                      className="btn"
                      onClick={() => setStatus(e._id, "published")}
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      className="btn-outline"
                      style={{ color: "#111", borderColor: "#111" }}
                      onClick={() => setStatus(e._id, "draft")}
                    >
                      Unpublish
                    </button>
                  )}
                </span>
              </div>
            ))}
            {expos.length === 0 && (
              <div
                style={{
                  background: "#f8fafc",
                  padding: 14,
                  borderRadius: 12,
                  marginTop: 8,
                }}
              >
                <b>No expos yet</b>
                <p
                  className="muted"
                  style={{ fontSize: 13, margin: "6px 0 0" }}
                >
                  Upar se pehla Expo banao, phir yahan dikhega.
                </p>
              </div>
            )}
          </div>
          <div className="box" style={{ borderTop: "4px solid #22c55e" }}>
            <h3>🎤 Add Speaker ({speakersList.length})</h3>
            <form onSubmit={addSpeaker} style={{ marginTop: 12 }}>
              <div style={grid2}>
                <div>
                  <label style={lbl}>Speaker Name *</label>
                  <input
                    style={inp}
                    value={speaker.name}
                    onChange={(e) =>
                      setSpeaker({ ...speaker, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Expertise *</label>
                  <input
                    style={inp}
                    value={speaker.expertise}
                    onChange={(e) =>
                      setSpeaker({ ...speaker, expertise: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Bio *</label>
                <textarea
                  style={{ ...inp, minHeight: 70 }}
                  value={speaker.bio}
                  onChange={(e) =>
                    setSpeaker({ ...speaker, bio: e.target.value })
                  }
                  required
                />
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Email</label>
                <input
                  style={inp}
                  value={speaker.email}
                  onChange={(e) =>
                    setSpeaker({ ...speaker, email: e.target.value })
                  }
                />
              </div>
              <button
                className="btn"
                style={{ marginTop: 12, width: "100%", padding: 12 }}
              >
                Add Speaker
              </button>
            </form>
            {speakersList.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <b>Speakers in Selected Expo:</b>
                {speakersList.map((s) => (
                  <p key={s._id} style={{ margin: "6px 0" }}>
                    • <b>{s.name}</b> — {s.expertise}
                  </p>
                ))}
              </div>
            )}
          </div>
          <div className="box" style={{ borderTop: "4px solid #a855f7" }}>
            <h3>📅 Add Session / Workshop</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              Session add karte hi Registered Attendees ko Notification jayegi.
            </p>
            <form onSubmit={addSession} style={{ marginTop: 12 }}>
              <div>
                <label style={lbl}>Session Title *</label>
                <input
                  style={inp}
                  value={session.title}
                  onChange={(e) =>
                    setSession({ ...session, title: e.target.value })
                  }
                  required
                />
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Description *</label>
                <textarea
                  style={{ ...inp, minHeight: 70 }}
                  value={session.description}
                  onChange={(e) =>
                    setSession({ ...session, description: e.target.value })
                  }
                  required
                />
              </div>
              <div style={{ ...grid2, marginTop: 12 }}>
                <div>
                  <label style={lbl}>Type</label>
                  <select
                    style={inp}
                    value={session.type}
                    onChange={(e) =>
                      setSession({ ...session, type: e.target.value })
                    }
                  >
                    <option value="workshop">Workshop</option>
                    <option value="session">Session</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Speaker</label>
                  <select
                    style={inp}
                    value={session.speakerId}
                    onChange={(e) =>
                      setSession({ ...session, speakerId: e.target.value })
                    }
                  >
                    <option value="">No Speaker</option>
                    {speakersList.map((sp) => (
                      <option key={sp._id} value={sp._id}>
                        {sp.name} - {sp.expertise}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Location</label>
                  <input
                    style={inp}
                    value={session.location}
                    onChange={(e) =>
                      setSession({ ...session, location: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label style={lbl}>Capacity</label>
                  <input
                    style={inp}
                    type="number"
                    value={session.capacity}
                    onChange={(e) =>
                      setSession({ ...session, capacity: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label style={lbl}>Start Time *</label>
                  <input
                    style={inp}
                    type="datetime-local"
                    value={session.startTime}
                    onChange={(e) =>
                      setSession({ ...session, startTime: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>End Time *</label>
                  <input
                    style={inp}
                    type="datetime-local"
                    value={session.endTime}
                    onChange={(e) =>
                      setSession({ ...session, endTime: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <button
                className="btn"
                style={{ marginTop: 12, width: "100%", padding: 12 }}
              >
                Add Session
              </button>
            </form>
          </div>
          <div className="box" style={{ borderTop: "4px solid #f59e0b" }}>
            <h3>🏢 Add Booth</h3>
            <form onSubmit={addBooth} style={{ marginTop: 12 }}>
              <div style={grid2}>
                <div>
                  <label style={lbl}>Booth Number *</label>
                  <input
                    style={inp}
                    value={booth.boothNumber}
                    onChange={(e) =>
                      setBooth({ ...booth, boothNumber: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Size</label>
                  <select
                    style={inp}
                    value={booth.size}
                    onChange={(e) =>
                      setBooth({ ...booth, size: e.target.value })
                    }
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Location *</label>
                  <input
                    style={inp}
                    value={booth.location}
                    onChange={(e) =>
                      setBooth({ ...booth, location: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Price (Rs)</label>
                  <input
                    style={inp}
                    type="number"
                    value={booth.price}
                    onChange={(e) =>
                      setBooth({ ...booth, price: e.target.value })
                    }
                  />
                </div>
              </div>
              <button
                className="btn"
                style={{ marginTop: 12, width: "100%", padding: 12 }}
              >
                Add Booth
              </button>
            </form>
          </div>
          <div className="box" style={{ borderTop: "4px solid #ef4444" }}>
            <h3>
              📋 Exhibitor Applications ({apps.length}) — Pending: {pendingApps}
            </h3>
            <p className="muted">
              Approve an application first, then the exhibitor can reserve a
              booth.
            </p>
            <button
              className="btn-dark"
              onClick={() => {
                loadApps();
              }}
              style={{ marginBottom: 10, marginTop: 10 }}
            >
              Refresh Applications
            </button>
            {apps.map((a) => (
              <div
                key={a._id}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <span>
                  <b>{a.companyName}</b> — {a.expoTitle || a.expo?.title} —{" "}
                  <span className="badge">{a.status}</span>
                  <br />
                  <small className="muted">
                    {a.exhibitor?.name} — {a.contactEmail} — {a.contactPhone} —{" "}
                    {a.description}
                  </small>
                </span>
                {a.status === "pending" && (
                  <span
                    className="expo-actions"
                    style={{ display: "flex", gap: 8 }}
                  >
                    <button
                      className="btn"
                      onClick={() => review(a._id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => review(a._id, "rejected")}
                    >
                      Reject
                    </button>
                  </span>
                )}
              </div>
            ))}
            {apps.length === 0 && (
              <div
                style={{ background: "#f8fafc", padding: 14, borderRadius: 12 }}
              >
                <b>No applications yet</b>
                <p
                  className="muted"
                  style={{ fontSize: 13, margin: "6px 0 0" }}
                >
                  Jab koi Exhibitor Apply karega, to yahan aa jayega.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
