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
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          Event<span>Sphere</span>
        </div>
        <p className="admin-menu-title">ATTENDEE MENU</p>
        <Link to="/attendee" className="admin-link active">
          <span>🏠 Overview</span>
        </Link>
        <Link to="/expos" className="admin-link">
          <span>🎪 Browse Expos</span>
          <span className="admin-count">{regs.length}</span>
        </Link>
        <Link to="/messages" className="admin-link">
          <span>💬 Messages</span>
        </Link>
        <Link to="/feedback" className="admin-link">
          <span>⭐ My Feedback</span>
        </Link>
        <button className="admin-link" onClick={load}>
          <span>🔄 Refresh Data</span>
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <h2>Attendee Dashboard</h2>
            <p className="muted">Welcome, {user?.name}</p>
          </div>
          <Link to="/expos" className="te-btn small">
            Browse Expos →
          </Link>
        </div>
        <div className="admin-stats">
          <Link to="/expos" className="admin-stat navy">
            <b>{regs.length}</b>
            <p>🎪 My Expos</p>
          </Link>
          <div className="admin-stat red2">
            <b>{sessions.length}</b>
            <p>📅 Sessions Booked</p>
          </div>
          <div className="admin-stat navy2">
            <b>{bookmarks.length}</b>
            <p>⭐ Bookmarks</p>
          </div>
          <div className="admin-stat red">
            <b>{unreadCount}</b>
            <p>🔔 Unread Notifications • Total: {notifs.length}</p>
          </div>
        </div>
        <div className="admin-card" style={{ marginBottom: 18 }}>
          <h3>My Registered Expos ({regs.length})</h3>
          {regs.map((r) => (
            <div key={r._id} className="admin-row">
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
        <div className="admin-card" style={{ marginBottom: 18 }}>
          <h3>My Sessions ({sessions.length})</h3>
          {sessions.map((s) => {
            const sess = s.session || {};
            const exId = sess.expo?._id || sess.expo;
            return (
              <div key={s._id} className="admin-row">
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
        <div className="admin-card" style={{ marginBottom: 18 }}>
          <h3>My Bookmarks ({bookmarks.length})</h3>
          {bookmarks.map((b) => {
            const sess = b.session || b;
            return (
              <div key={b._id || sess._id} className="admin-row">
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
        <div className="admin-card" style={{ marginBottom: 18 }}>
          <h3>Notifications ({notifs.length})</h3>
          {notifs.slice(0, 5).map((n) => (
            <div key={n._id} className="admin-row">
              <span>
                🔔 <b>{n.title}</b> — {n.message}
              </span>
            </div>
          ))}
          {notifs.length === 0 && (
            <div className="page-empty" style={{ textAlign: "left" }}>
              <b>No notifications yet</b>
              <p className="muted">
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
        <div className="admin-card dash-cta">
          <h3>Explore More Expos</h3>
          <Link to="/expos" className="te-btn small">
            Browse All Expos →
          </Link>
        </div>
      </div>
    </div>
  );
}
