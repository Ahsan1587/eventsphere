import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
const cleanName = (n) =>
  String(n || "")
    .replace(/\{\{\{[^}]*\}\}\}/g, "")
    .replace(/\{\{\/[^}]*\}\}/g, "")
    .replace(/\{\{[^}]*\}\}/g, "")
    .replace(/\{[^}]*\}/g, "")
    .trim();
export default function ExpoDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [expo, setExpo] = useState(null);
  const [booths, setBooths] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [speakers, setSpeakers] = useState([]);
  const [myApp, setMyApp] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "" });
  const [applyForm, setApplyForm] = useState({
    companyName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    description: "",
  });
  const [showApply, setShowApply] = useState(false);
  const show = (msg, type = "") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 4000);
  };
  const load = async () => {
    try {
      const r = await api.get(`/expos/${id}`);
      setExpo(r.data.expo);
      const b = await api.get(`/booths/expo/${id}`);
      setBooths(b.data.booths || []);
      const s = await api.get(`/sessions/expo/${id}`);
      setSessions(s.data.sessions || []);
      const sp = await api.get(`/speakers/expo/${id}`);
      setSpeakers(sp.data.speakers || []);
      if (user?.role === "exhibitor") {
        try {
          const a = await api.get("/applications/my");
          const found = (a.data.applications || []).find(
            (x) => x.expo?._id === id || x.expo === id,
          );
          setMyApp(found || null);
        } catch {}
      }
      if (user?.role === "attendee") {
        try {
          const reg = await api.get("/registrations/my");
          setIsRegistered(
            (reg.data.registrations || []).some(
              (x) =>
                (x.expo?._id === id || x.expo === id) &&
                x.status === "registered",
            ),
          );
        } catch {}
      }
    } catch {}
  };
  useEffect(() => {
    load();
  }, [id]);
  const registerExpo = async () => {
    if (!user) return navigate("/login");
    try {
      await api.post(`/registrations/expo/${id}`);
      show("Registered successfully for this expo.");
      setIsRegistered(true);
    } catch (e) {
      show(e.response?.data?.message || "Registration failed", "error");
    }
  };
  const applyExpo = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    try {
      await api.post(`/applications/expo/${id}`, applyForm);
      show(
        "Application submitted successfully. Please wait for organizer approval, then you can reserve a booth.",
      );
      setShowApply(false);
      load();
    } catch (ex) {
      show(ex.response?.data?.message || "Application failed", "error");
    }
  };
  const reserve = async (boothId) => {
    if (!user) return navigate("/login");
    if (user.role === "exhibitor" && myApp?.status !== "approved")
      return show(
        "Approved application required to reserve booth. Please apply first and wait for organizer approval.",
        "error",
      );
    try {
      await api.patch(`/booths/${boothId}/reserve`);
      show("Booth reserved successfully.");
      load();
    } catch (e) {
      show(e.response?.data?.message || "Reserve failed", "error");
    }
  };
  const bookSession = async (sid) => {
    if (!user) return navigate("/login");
    if (!isRegistered && user.role === "attendee")
      return show(
        "Please register for this expo first, then book the session.",
        "error",
      );
    try {
      await api.post(`/sessions/${sid}/register`);
      show("Session booked successfully.");
    } catch (e) {
      show(e.response?.data?.message || "Session booking failed", "error");
    }
  };
  const bookmark = async (sid) => {
    if (!user) return navigate("/login");
    try {
      await api.post(`/sessions/${sid}/bookmark`);
      show("Session bookmarked successfully.");
    } catch (e) {
      show(e.response?.data?.message || "Bookmark failed", "error");
    }
  };
  const startChat = async (recipientId, type) => {
    if (!user) return navigate("/login");
    if (!recipientId) return show("Recipient not found", "error");
    try {
      await api.post("/messages/conversations", {
        expoId: id,
        recipientId,
        type,
      });
      show("Conversation opened.");
      navigate("/messages");
    } catch (e) {
      show(e.response?.data?.message || "Unable to open conversation", "error");
    }
  };
  if (!expo) return <div className="container section">Loading...</div>;
  const isAdmin = user?.role === "admin";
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
  const exhibitors = [];
  const seenEx = new Set();
  booths.forEach((b) => {
    const ex = b.exhibitor;
    const exId = ex?._id || ex;
    if (b.status === "reserved" && exId && !seenEx.has(String(exId))) {
      seenEx.add(String(exId));
      exhibitors.push({
        id: exId,
        name: cleanName(ex?.name) || `Exhibitor — Booth #${b.boothNumber}`,
        boothNumber: b.boothNumber,
      });
    }
  });
  const organizerId = expo.createdBy?._id || expo.createdBy;
  return (
    <div className="container section">
      <Toast msg={toast.msg} type={toast.type} />
      <div
        style={{
          position: "relative",
          borderRadius: 18,
          overflow: "hidden",
          marginBottom: 18,
        }}
      >
        <img
          src={
            expo.bannerImage ||
            "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000"
          }
          style={{
            width: "100%",
            height: 280,
            objectFit: "cover",
            display: "block",
          }}
          alt=""
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: "22px 22px 18px",
            background: "linear-gradient(transparent, rgba(0,0,0,.78))",
            color: "#fff",
          }}
        >
          <span
            className="pill"
            style={{ background: "#f59e0b", color: "#111" }}
          >
            {expo.category} — {expo.status}
          </span>
          {isAdmin && (
            <p style={{ marginTop: 8 }}>
              <span
                className="badge"
                style={{ background: "#fff", color: "#111" }}
              >
                Admin View — Read Only
              </span>
            </p>
          )}
          <h2 style={{ margin: "8px 0 4px", fontSize: 28, color: "#fff" }}>
            {expo.title}
          </h2>
          <p style={{ margin: 0, color: "#e2e8f0", fontSize: 14 }}>
            {expo.location} — {new Date(expo.startDate).toLocaleDateString()} —{" "}
            {new Date(expo.endDate).toLocaleDateString()}
          </p>
        </div>
      </div>
      <div className="detail">
        <div>
          <div className="box">
            <h3>About This Expo</h3>
            <p style={{ marginTop: 8, lineHeight: 1.7 }}>{expo.description}</p>
          </div>
          <div className="box">
            <h3>Booths ({booths.length})</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))",
                gap: 12,
                marginTop: 12,
              }}
            >
              {booths.map((b) => (
                <div
                  key={b._id}
                  style={{
                    border: "1px solid #eee",
                    borderRadius: 12,
                    padding: 14,
                  }}
                >
                  <b>Booth #{b.boothNumber}</b>
                  <br />
                  <small className="muted">
                    {b.size} — {b.location}
                  </small>
                  <br />
                  <b>Rs {b.price || 0}</b>
                  <br />
                  {isAdmin ? (
                    <span
                      className="badge"
                      style={{ marginTop: 8, display: "inline-block" }}
                    >
                      Admin View
                    </span>
                  ) : b.status === "available" ? (
                    user?.role === "exhibitor" &&
                    myApp?.status === "approved" ? (
                      <button
                        className="btn"
                        style={{ marginTop: 8, width: "100%" }}
                        onClick={() => reserve(b._id)}
                      >
                        Reserve
                      </button>
                    ) : user?.role === "exhibitor" ? (
                      <span
                        className="badge"
                        style={{ marginTop: 8, display: "inline-block" }}
                      >
                        {myApp
                          ? "Waiting for approval"
                          : "Apply first to reserve"}
                      </span>
                    ) : user?.role === "attendee" ? (
                      <span
                        className="badge"
                        style={{ marginTop: 8, display: "inline-block" }}
                      >
                        For Exhibitors
                      </span>
                    ) : (
                      <span
                        className="badge"
                        style={{ marginTop: 8, display: "inline-block" }}
                      >
                        Available
                      </span>
                    )
                  ) : (
                    <span
                      className="badge"
                      style={{ marginTop: 8, display: "inline-block" }}
                    >
                      Reserved
                    </span>
                  )}
                </div>
              ))}
            </div>
            {booths.length === 0 && <p className="muted">No booths yet.</p>}
          </div>
          <div className="box">
            <h3>Sessions & Workshops ({sessions.length})</h3>
            {!isAdmin && (
              <p className="muted">
                Attendee: pehle Expo pe Register karo, phir yahan se Book
                Session dabao.
              </p>
            )}
            {sessions.map((s) => (
              <div
                key={s._id}
                style={{
                  padding: "14px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "flex-start",
                }}
              >
                <span>
                  <b>{s.title}</b> — {s.type} —{" "}
                  {cleanName(s.speaker?.name) || "TBA"}
                  <br />
                  <small className="muted">
                    {s.startTime ? new Date(s.startTime).toLocaleString() : ""}{" "}
                    — Capacity {s.capacity}
                  </small>
                  <br />
                  <small className="muted">{s.description || ""}</small>
                </span>
                {isAdmin ? (
                  <span className="badge">Admin View</span>
                ) : (
                  <span
                    style={{
                      display: "flex",
                      gap: 6,
                      flexDirection: "column",
                      minWidth: 120,
                    }}
                  >
                    <button className="btn" onClick={() => bookSession(s._id)}>
                      Book Session
                    </button>
                    <button
                      className="btn-dark"
                      onClick={() => bookmark(s._id)}
                    >
                      Bookmark
                    </button>
                  </span>
                )}
              </div>
            ))}
            {sessions.length === 0 && <p className="muted">No sessions yet.</p>}
          </div>
        </div>
        <div>
          <div className="box">
            <h3>Join This Expo</h3>
            {isAdmin && <p className="muted"></p>}
            {!isAdmin && user?.role === "attendee" && (
              <>
                {isRegistered ? (
                  <p>
                    <b>Registered</b> <span className="badge">Registered</span>
                    <br />
                    <span className="muted"></span>
                  </p>
                ) : (
                  <button
                    className="btn"
                    onClick={registerExpo}
                    style={{ width: "100%", padding: 12 }}
                  >
                    Register as Attendee
                  </button>
                )}
              </>
            )}
            {!isAdmin && user?.role === "exhibitor" && (
              <div>
                {!myApp && !showApply && (
                  <button
                    className="btn"
                    style={{ width: "100%", padding: 12 }}
                    onClick={() => setShowApply(true)}
                  >
                    Apply as Exhibitor
                  </button>
                )}
                {myApp && (
                  <p>
                    <b>Application Status:</b>{" "}
                    <span className="badge">{myApp.status}</span>
                    <br />
                    <span className="muted">
                      {myApp.status === "pending"
                        ? "Organizer will approve soon. After approval you can reserve a booth."
                        : myApp.status === "approved"
                          ? "Approved. Now you can reserve a booth from the Booths list."
                          : "Rejected by organizer."}
                    </span>
                  </p>
                )}
                {showApply && (
                  <form onSubmit={applyExpo} style={{ marginTop: 12 }}>
                    <div>
                      <label style={lbl}>Company Name</label>
                      <input
                        style={inp}
                        value={applyForm.companyName}
                        onChange={(e) =>
                          setApplyForm({
                            ...applyForm,
                            companyName: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <label style={lbl}>Contact Name</label>
                      <input
                        style={inp}
                        value={applyForm.contactName}
                        onChange={(e) =>
                          setApplyForm({
                            ...applyForm,
                            contactName: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <label style={lbl}>Contact Email</label>
                      <input
                        style={inp}
                        value={applyForm.contactEmail}
                        onChange={(e) =>
                          setApplyForm({
                            ...applyForm,
                            contactEmail: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <label style={lbl}>Contact Phone</label>
                      <input
                        style={inp}
                        value={applyForm.contactPhone}
                        onChange={(e) =>
                          setApplyForm({
                            ...applyForm,
                            contactPhone: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <label style={lbl}>Description</label>
                      <textarea
                        style={{ ...inp, minHeight: 80 }}
                        value={applyForm.description}
                        onChange={(e) =>
                          setApplyForm({
                            ...applyForm,
                            description: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <button
                      className="btn"
                      style={{ width: "100%", padding: 12, marginTop: 12 }}
                    >
                      Submit Application
                    </button>
                  </form>
                )}
              </div>
            )}
            {!isAdmin && !user && (
              <Link
                to="/login"
                className="btn"
                style={{ display: "block", textAlign: "center" }}
              >
                Login to Join
              </Link>
            )}
          </div>
          {!isAdmin &&
            user?.role === "attendee" &&
            isRegistered &&
            expo.status === "published" && (
              <div className="box">
                <h3>Contact / Messages</h3>

                {organizerId && organizerId !== user?._id && (
                  <button
                    className="btn-dark"
                    style={{ width: "100%", padding: 11, marginTop: 8 }}
                    onClick={() => startChat(organizerId, "organizer_support")}
                  >
                    Message Organizer
                  </button>
                )}
                <div style={{ marginTop: 14 }}>
                  <b>Exhibitors ({exhibitors.length})</b>
                  {exhibitors.map((ex) => (
                    <div
                      key={ex.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        alignItems: "center",
                        padding: "10px 0",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      <span style={{ fontSize: 14 }}>
                        <b>{ex.name}</b>
                        <br />
                        <small className="muted">Booth #{ex.boothNumber}</small>
                      </span>
                      <button
                        className="btn"
                        style={{ padding: "8px 14px" }}
                        onClick={() => startChat(ex.id, "attendee_exhibitor")}
                      >
                        Message
                      </button>
                    </div>
                  ))}
                  {exhibitors.length === 0 && (
                    <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
                      Abhi kisi Exhibitor ne Booth Reserve nahi kiya. Jab koi
                      Booth Reserve karega, to yahan uska Message button aa
                      jayega.
                    </p>
                  )}
                </div>
              </div>
            )}
          {!isAdmin && user?.role === "attendee" && !isRegistered && (
            <div className="box">
              <h3>Contact / Messages</h3>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                Message karne ke liye pehle is Expo pe Register karo.
              </p>
            </div>
          )}
          <div className="box">
            <h3>Speakers ({speakers.length})</h3>
            {speakers.map((sp) => (
              <div
                key={sp._id}
                style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}
              >
                <b>{cleanName(sp.name)}</b>
                <br />
                <span className="muted" style={{ fontSize: 13 }}>
                  {sp.expertise} — {sp.bio?.slice(0, 80)}
                </span>
              </div>
            ))}
            {speakers.length === 0 && <p className="muted">No speakers yet.</p>}
          </div>
          <div className="box">
            <h3>Expo Details</h3>
            <p style={{ fontSize: 14, lineHeight: 1.7 }}>
              <b>Category:</b> {expo.category}
              <br />
              <b>Location:</b> {expo.location}
              <br />
              <b>Status:</b> {expo.status}
              <br />
              <b>Dates:</b> {new Date(expo.startDate).toLocaleDateString()} —{" "}
              {new Date(expo.endDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
