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
  const pendingApps = apps.filter((a) => a.status === "pending").length;
  return (
    <div className="admin-shell">
      <Toast msg={toast.msg} type={toast.type} />
      <aside className="admin-sidebar">
        <div className="admin-brand">
          Event<span>Sphere</span>
        </div>
        <p className="admin-menu-title">ORGANIZER MENU</p>
        <Link to="/organizer" className="admin-link active">
          <span>🎪 My Expos</span>
          <span className="admin-count">{expos.length}</span>
        </Link>
        <Link to="/expos" className="admin-link">
          <span>🌐 All Expos</span>
        </Link>
        <Link to="/messages" className="admin-link">
          <span>💬 Messages</span>
        </Link>
        <button className="admin-link" onClick={load}>
          <span>🔄 Refresh Data</span>
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <h2>Organizer Dashboard</h2>
            <p className="muted">
              Welcome, {user?.name} • Apne Expos manage karo
            </p>
          </div>
          <Link to="/expos" className="te-btn small">
            All Expos →
          </Link>
        </div>
        <div className="admin-stats">
          <div className="admin-stat navy">
            <b>{expos.length}</b>
            <p>🎪 My Expos</p>
          </div>
          <div className="admin-stat red2">
            <b>{apps.length}</b>
            <p>📋 Applications</p>
          </div>
          <div className="admin-stat navy2">
            <b>{speakersList.length}</b>
            <p>🎤 Speakers</p>
          </div>
          <div className="admin-stat red">
            <b>{pendingApps}</b>
            <p>⏳ Pending Applications</p>
          </div>
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>✨ Create New Expo</h3>
          </div>
          <form onSubmit={create} className="fb-form">
            <div>
              <label>Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label>Description *</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                required
              />
            </div>
            <div className="dh-grid">
              <div>
                <label>Location *</label>
                <input
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Category *</label>
                <select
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
                <label>Start Date *</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>End Date *</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <div className="dh-upload inner">
              <label>Banner Image — Upload from Computer (Cloudinary)</label>
              <input type="file" accept="image/*" onChange={onBannerFile} />
              {(bannerPreview || form.bannerImage) && (
                <img
                  src={bannerPreview || form.bannerImage}
                  alt="preview"
                  className="dh-banner"
                />
              )}
            </div>
            <div>
              <label>Ya Banner Image Link</label>
              <input
                value={form.bannerImage}
                onChange={(e) => {
                  setForm({ ...form, bannerImage: e.target.value });
                  setBannerFile(null);
                  setBannerPreview("");
                }}
              />
            </div>
            <button className="te-btn ex-full">Create Expo</button>
          </form>
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>📋 My Expos</h3>
            <span className="msg-count">{expos.length}</span>
          </div>
          <div className="ex-body">
            <div className="fb-form" style={{ padding: 0 }}>
              <div>
                <label>
                  Select Expo — Speaker / Session / Booth isi ke liye add hoga
                </label>
                <select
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
            </div>
            {expos.map((e) => (
              <div key={e._id} className="admin-row">
                <span className="dh-expo">
                  {e.bannerImage && <img src={e.bannerImage} alt="" />}
                  <span>
                    <b>{e.title}</b> — <span className="badge">{e.status}</span>
                    <br />
                    <small className="muted">
                      {e.location} • {e.category}
                    </small>
                  </span>
                </span>
                <span className="dh-actions">
                  <Link to={`/expos/${e._id}`} className="btn-dark">
                    View →
                  </Link>
                  {e.status !== "published" ? (
                    <button
                      className="te-btn small"
                      onClick={() => setStatus(e._id, "published")}
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      className="btn-dark"
                      onClick={() => setStatus(e._id, "draft")}
                    >
                      Unpublish
                    </button>
                  )}
                </span>
              </div>
            ))}
            {expos.length === 0 && (
              <div className="page-empty" style={{ textAlign: "left" }}>
                <b>No expos yet</b>
                <p className="muted">
                  Upar se pehla Expo banao, phir yahan dikhega.
                </p>
              </div>
            )}
          </div>
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>🎤 Add Speaker</h3>
            <span className="msg-count">{speakersList.length}</span>
          </div>
          <form onSubmit={addSpeaker} className="fb-form">
            <div className="dh-grid">
              <div>
                <label>Speaker Name *</label>
                <input
                  value={speaker.name}
                  onChange={(e) =>
                    setSpeaker({ ...speaker, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Expertise *</label>
                <input
                  value={speaker.expertise}
                  onChange={(e) =>
                    setSpeaker({ ...speaker, expertise: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <div>
              <label>Bio *</label>
              <textarea
                value={speaker.bio}
                onChange={(e) =>
                  setSpeaker({ ...speaker, bio: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label>Email</label>
              <input
                value={speaker.email}
                onChange={(e) =>
                  setSpeaker({ ...speaker, email: e.target.value })
                }
              />
            </div>
            <button className="te-btn ex-full">Add Speaker</button>
          </form>
          {speakersList.length > 0 && (
            <div className="ex-body" style={{ paddingTop: 0 }}>
              <b>Speakers in Selected Expo:</b>
              {speakersList.map((s) => (
                <p key={s._id} style={{ margin: "6px 0" }}>
                  • <b>{s.name}</b> — {s.expertise}
                </p>
              ))}
            </div>
          )}
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>📅 Add Session / Workshop</h3>
          </div>
          <form onSubmit={addSession} className="fb-form">
            <p className="muted" style={{ fontSize: 13 }}>
              Session add karte hi Registered Attendees ko Notification jayegi.
            </p>
            <div>
              <label>Session Title *</label>
              <input
                value={session.title}
                onChange={(e) =>
                  setSession({ ...session, title: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label>Description *</label>
              <textarea
                value={session.description}
                onChange={(e) =>
                  setSession({ ...session, description: e.target.value })
                }
                required
              />
            </div>
            <div className="dh-grid">
              <div>
                <label>Type</label>
                <select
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
                <label>Speaker</label>
                <select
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
                <label>Location</label>
                <input
                  value={session.location}
                  onChange={(e) =>
                    setSession({ ...session, location: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Capacity</label>
                <input
                  type="number"
                  value={session.capacity}
                  onChange={(e) =>
                    setSession({ ...session, capacity: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Start Time *</label>
                <input
                  type="datetime-local"
                  value={session.startTime}
                  onChange={(e) =>
                    setSession({ ...session, startTime: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>End Time *</label>
                <input
                  type="datetime-local"
                  value={session.endTime}
                  onChange={(e) =>
                    setSession({ ...session, endTime: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <button className="te-btn ex-full">Add Session</button>
          </form>
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>🏢 Add Booth</h3>
          </div>
          <form onSubmit={addBooth} className="fb-form">
            <div className="dh-grid">
              <div>
                <label>Booth Number *</label>
                <input
                  value={booth.boothNumber}
                  onChange={(e) =>
                    setBooth({ ...booth, boothNumber: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Size</label>
                <select
                  value={booth.size}
                  onChange={(e) => setBooth({ ...booth, size: e.target.value })}
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
              <div>
                <label>Location *</label>
                <input
                  value={booth.location}
                  onChange={(e) =>
                    setBooth({ ...booth, location: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Price (Rs)</label>
                <input
                  type="number"
                  value={booth.price}
                  onChange={(e) =>
                    setBooth({ ...booth, price: e.target.value })
                  }
                />
              </div>
            </div>
            <button className="te-btn ex-full">Add Booth</button>
          </form>
        </div>
        <div className="fb-card">
          <div className="fb-card-head">
            <h3>📋 Exhibitor Applications — Pending: {pendingApps}</h3>
            <span className="msg-count">{apps.length}</span>
          </div>
          <div className="ex-body">
            <p className="muted">
              Approve an application first, then the exhibitor can reserve a
              booth.
            </p>
            <button
              className="btn-dark"
              onClick={() => {
                loadApps();
              }}
              style={{ marginBottom: 10, marginTop: 12 }}
            >
              Refresh Applications
            </button>
            {apps.map((a) => (
              <div key={a._id} className="admin-row">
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
                  <span className="dh-actions">
                    <button
                      className="te-btn small"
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
              <div className="page-empty" style={{ textAlign: "left" }}>
                <b>No applications yet</b>
                <p className="muted">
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
