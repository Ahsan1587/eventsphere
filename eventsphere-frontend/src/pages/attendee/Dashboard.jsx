import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
export default function AttendeeDashboard() {
  const { user } = useAuth();
  const [regs, setRegs] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const load = async () => {
    try {
      const r = await api.get("/registrations/my");
      setRegs(r.data.registrations || []);
      const s = await api.get("/sessions/my/registrations");
      setSessions(s.data.registrations || []);
      const b = await api.get("/sessions/my/bookmarks");
      setBookmarks(b.data.bookmarks || []);
      const n = await api.get("/notifications");
      setNotifs(n.data.notifications || []);
    } catch {}
  };
  useEffect(() => {
    load();
  }, []);
  const unreadCount = notifs.filter(
    (n) => n.isRead !== true && n.read !== true && n.is_read !== true,
  ).length;
  return (
    <div className="container section">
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
          <h2 style={{ margin: 0, fontSize: 26, color: "#fff" }}>
            Attendee Dashboard
          </h2>
          <p style={{ color: "#e2e8f0", margin: "6px 0 0" }}>
            Welcome, {user?.name}
          </p>
        </div>
        <Link
          to="/expos"
          className="btn"
          style={{ background: "#f59e0b", color: "#111", border: "none" }}
        >
          Browse Expos →
        </Link>
      </div>
      <div className="stat-grid" style={{ marginTop: 16 }}>
        <Link to="/expos" style={{ textDecoration: "none", color: "inherit" }}>
          <div
            className="stat"
            style={{ cursor: "pointer", borderTop: "4px solid #f59e0b" }}
          >
            <b style={{ fontSize: 26 }}>🎪 {regs.length}</b>
            <p className="muted">My Expos — Click to Browse More</p>
          </div>
        </Link>
        <div className="stat" style={{ borderTop: "4px solid #3b82f6" }}>
          <b style={{ fontSize: 26 }}>📅 {sessions.length}</b>
          <p className="muted">Sessions Booked</p>
        </div>
        <div className="stat" style={{ borderTop: "4px solid #22c55e" }}>
          <b style={{ fontSize: 26 }}>⭐ {bookmarks.length}</b>
          <p className="muted">Bookmarks</p>
        </div>
        <div className="stat" style={{ borderTop: "4px solid #a855f7" }}>
          <b style={{ fontSize: 26 }}>🔔 {unreadCount}</b>
          <p className="muted">Unread Notifications • Total: {notifs.length}</p>
        </div>
      </div>
      <div className="dash" style={{ marginTop: 16 }}>
        <div className="sidebar">
          <Link to="/attendee" className="active">
            Overview
          </Link>
          <Link to="/expos">Browse Expos</Link>
          <Link to="/messages">Messages</Link>
          <Link to="/feedback">My Feedback</Link>
        </div>
        <div>
          <div className="box">
            <h3>My Registered Expos ({regs.length})</h3>
            {regs.map((r) => (
              <div
                key={r._id}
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
                  <b>{r.expo?.title}</b>
                  <br />
                  <small className="muted">
                    {r.expo?.location} •{" "}
                    {r.expo?.startDate
                      ? new Date(r.expo?.startDate).toLocaleDateString()
                      : ""}
                  </small>
                  <br />
                  <span className="badge">{r.status || "registered"}</span>
                </span>
                <Link to={`/expos/${r.expo?._id}`} className="btn-dark">
                  View Expo →
                </Link>
              </div>
            ))}
            {regs.length === 0 && (
              <p className="muted">
                No registrations yet. <Link to="/expos">Browse expos</Link>
              </p>
            )}
          </div>
          <div className="box">
            <h3>My Sessions ({sessions.length})</h3>
            {sessions.map((s) => {
              const sess = s.session || {};
              const exId = sess.expo?._id || sess.expo;
              return (
                <div
                  key={s._id}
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
                    <b>{sess.title}</b> • {sess.type}
                    <br />
                    <small className="muted">
                      {sess.speaker?.name || ""}{" "}
                      {sess.startTime
                        ? `• ${new Date(sess.startTime).toLocaleString()}`
                        : ""}
                    </small>
                  </span>
                  {exId ? (
                    <Link to={`/expos/${exId}`} className="btn-dark">
                      View Expo →
                    </Link>
                  ) : (
                    <span className="badge">Booked</span>
                  )}
                </div>
              );
            })}
            {sessions.length === 0 && (
              <p className="muted">No sessions booked.</p>
            )}
          </div>
          <div className="box">
            <h3>My Bookmarks ({bookmarks.length})</h3>
            {bookmarks.map((b) => {
              const sess = b.session || b;
              return (
                <div
                  key={b._id || sess._id}
                  style={{
                    padding: "10px 0",
                    borderBottom: "1px solid #eee",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <span>
                    ⭐ <b>{sess.title}</b> • {sess.type}
                  </span>
                  {sess.expo && (
                    <Link
                      to={`/expos/${sess.expo._id || sess.expo}`}
                      className="btn-dark"
                    >
                      View Expo →
                    </Link>
                  )}
                </div>
              );
            })}
            {bookmarks.length === 0 && (
              <p className="muted">
                No bookmarks yet. Session pe Bookmark dabao to yahan aayega.
              </p>
            )}
          </div>
          <div className="box">
            <h3>Notifications ({notifs.length})</h3>
            {notifs.slice(0, 5).map((n) => (
              <div
                key={n._id}
                style={{
                  padding: "10px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  gap: 10,
                }}
              >
                <span>🔔</span>
                <span>
                  <b>{n.title}</b> — {n.message}
                </span>
              </div>
            ))}
            {notifs.length === 0 && (
              <div
                style={{ background: "#f8fafc", padding: 14, borderRadius: 12 }}
              >
                <b>No notifications yet</b>
                <p
                  className="muted"
                  style={{ fontSize: 13, lineHeight: 1.6, margin: "6px 0 0" }}
                >
                  Jab Organizer tumhare Registered Expo me naya Session add
                  karega, ya tumhe Message karega, to yahan Notification aa
                  jayegi. Abhi Backend ne koi Notification banayi nahi, isliye 0
                  hai.
                </p>
                <button
                  className="btn-dark"
                  style={{ marginTop: 10 }}
                  onClick={load}
                >
                  Refresh Notifications
                </button>
              </div>
            )}
          </div>
          <div
            className="box"
            style={{
              textAlign: "center",
              background: "linear-gradient(120deg,#0f172a,#b45309)",
              color: "#fff",
            }}
          >
            <h3 style={{ color: "#fff" }}>Explore More Expos</h3>
            <Link
              to="/expos"
              className="btn"
              style={{
                display: "inline-block",
                marginTop: 10,
                background: "#f59e0b",
                color: "#111",
                border: "none",
              }}
            >
              Browse All Expos →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
