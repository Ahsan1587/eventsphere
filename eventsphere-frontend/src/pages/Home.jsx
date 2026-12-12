import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
export default function Home() {
  const [expos, setExpos] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        const e = await api.get("/expos");
        setExpos(e.data.expos || e.data || []);
      } catch {}
      try {
        const x = await api.get("/exhibitors/featured");
        setExhibitors(x.data.exhibitors || x.data || []);
      } catch {
        try {
          const x2 = await api.get("/exhibitors");
          setExhibitors((x2.data.exhibitors || x2.data || []).slice(0, 4));
        } catch {}
      }
    })();
  }, []);
  const cats = [
    { n: "Technology", e: "💻", d: "AI, Software, Robotics & Gadgets" },
    { n: "Fashion", e: "👗", d: "Clothing, Jewellery & Lifestyle" },
    { n: "Food", e: "🍔", d: "Food, Taste & Restaurants" },
    { n: "Education", e: "🎓", d: "Universities, Career & Courses" },
  ];
  return (
    <div>
      {/* HERO */}
      <div
        style={{
          background:
            "linear-gradient(120deg,#0f172a 0%,#1e293b 55%,#b45309 130%)",
          color: "#fff",
          padding: "56px 0 48px",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            gap: 32,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: "1 1 420px" }}>
            <span
              style={{
                background: "#f59e0b",
                color: "#111",
                padding: "6px 12px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              ✦ PAKISTAN'S EXPO MANAGEMENT PLATFORM
            </span>
            <h1
              style={{ fontSize: 42, lineHeight: 1.15, margin: "16px 0 12px" }}
            >
              Discover Expos,
              <br />
              Meet Exhibitors,
              <br />
              <span style={{ color: "#f59e0b" }}>Grow Your Business.</span>
            </h1>
            <p style={{ color: "#cbd5e1", fontSize: 16, lineHeight: 1.6 }}>
              EventSphere is a complete expo & trade-show management platform.
              Expos dekho, Exhibitor bano, Booth book karo, Sessions attend karo
              — sab ek jagah.
            </p>
            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 18,
                flexWrap: "wrap",
              }}
            >
              <Link to="/expos" className="btn">
                Explore Expos →
              </Link>
              <Link
                to="/register"
                className="btn-dark"
                style={{ background: "#fff", color: "#111" }}
              >
                Join as Exhibitor
              </Link>
            </div>
            <div style={{ display: "flex", gap: 24, marginTop: 24 }}>
              <div>
                <b style={{ fontSize: 22 }}>{expos.length}+</b>
                <br />
                <small style={{ color: "#94a3b8" }}>Live Expos</small>
              </div>
              <div>
                <b style={{ fontSize: 22 }}>500+</b>
                <br />
                <small style={{ color: "#94a3b8" }}>Visitors</small>
              </div>
              <div>
                <b style={{ fontSize: 22 }}>50+</b>
                <br />
                <small style={{ color: "#94a3b8" }}>Exhibitors</small>
              </div>
            </div>
          </div>
          <div style={{ flex: "1 1 320px" }}>
            <img
              src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=80"
              alt="Expo"
              style={{
                width: "100%",
                height: 300,
                objectFit: "cover",
                borderRadius: 18,
                boxShadow: "0 20px 40px rgba(0,0,0,.4)",
              }}
            />
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <img
                src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=400&q=80"
                alt=""
                style={{
                  width: "32%",
                  height: 90,
                  objectFit: "cover",
                  borderRadius: 12,
                }}
              />
              <img
                src="https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&q=80"
                alt=""
                style={{
                  width: "32%",
                  height: 90,
                  objectFit: "cover",
                  borderRadius: 12,
                }}
              />
              <img
                src="https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=400&q=80"
                alt=""
                style={{
                  width: "32%",
                  height: 90,
                  objectFit: "cover",
                  borderRadius: 12,
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="container section">
        {/* UPCOMING EXPOS - DB SE */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h2>Upcoming Expos</h2>
            <p className="muted">
              Published expos from organizers across industries.
            </p>
          </div>
          <Link to="/expos" className="btn-dark">
            View All →
          </Link>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))",
            gap: 18,
            marginTop: 18,
          }}
        >
          {expos.map((e) => (
            <div
              key={e._id}
              className="card"
              style={{ overflow: "hidden", padding: 0 }}
            >
              <img
                src={
                  e.bannerImage ||
                  e.image ||
                  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80"
                }
                alt={e.title}
                style={{ width: "100%", height: 160, objectFit: "cover" }}
              />
              <div style={{ padding: 14 }}>
                <span className="badge">{e.category}</span>
                <h3 style={{ margin: "8px 0 4px", fontSize: 16 }}>{e.title}</h3>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
                  {e.location} •{" "}
                  {e.startDate
                    ? new Date(e.startDate).toLocaleDateString()
                    : ""}{" "}
                  - {e.endDate ? new Date(e.endDate).toLocaleDateString() : ""}
                </p>
                <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
                  {e.description ? e.description.slice(0, 90) + "..." : ""}
                </p>
                <Link
                  to={`/expos/${e._id}`}
                  className="btn"
                  style={{ display: "inline-block", marginTop: 8 }}
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
          {expos.length === 0 && <p className="muted">No expos yet.</p>}
        </div>
        {/* CATEGORIES */}
        <h2 style={{ marginTop: 36 }}>Browse by Category</h2>
        <p className="muted">Apni pasand ki category chuno.</p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
            gap: 16,
            marginTop: 14,
          }}
        >
          {cats.map((c) => (
            <Link
              key={c.n}
              to="/expos"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="box" style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36 }}>{c.e}</div>
                <h3 style={{ margin: "8px 0 4px" }}>{c.n}</h3>
                <p className="muted" style={{ fontSize: 13 }}>
                  {c.d}
                </p>
              </div>
            </Link>
          ))}
        </div>
        {/* HOW IT WORKS */}
        <h2 style={{ marginTop: 36 }}>How EventSphere Works</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
            gap: 16,
            marginTop: 14,
          }}
        >
          <div className="box">
            <b style={{ fontSize: 28, color: "#f59e0b" }}>01</b>
            <h3>Explore Expos</h3>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>
              Upcoming Expos dekho, Details parho, Date aur Location check karo.
            </p>
          </div>
          <div className="box">
            <b style={{ fontSize: 28, color: "#f59e0b" }}>02</b>
            <h3>Register / Apply</h3>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>
              Attendee Expo me Register kare, Exhibitor Application bheje.
            </p>
          </div>
          <div className="box">
            <b style={{ fontSize: 28, color: "#f59e0b" }}>03</b>
            <h3>Book Booth & Session</h3>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>
              Apni pasand ka Booth Reserve karo aur Sessions Book karo.
            </p>
          </div>
          <div className="box">
            <b style={{ fontSize: 28, color: "#f59e0b" }}>04</b>
            <h3>Attend & Connect</h3>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>
              Expo attend karo, Exhibitors se milo, Feedback do.
            </p>
          </div>
        </div>
        {/* FEATURES */}
        <h2 style={{ marginTop: 36 }}>Why Choose EventSphere?</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))",
            gap: 16,
            marginTop: 14,
          }}
        >
          <div className="box">
            🎟️ <b>Easy Registration</b>
            <p className="muted" style={{ fontSize: 14 }}>
              1 click me Expo me Register ho jao.
            </p>
          </div>
          <div className="box">
            🏢 <b>Booth Booking</b>
            <p className="muted" style={{ fontSize: 14 }}>
              Live Booth dekh ke apna Booth Reserve karo.
            </p>
          </div>
          <div className="box">
            🎤 <b>Sessions & Speakers</b>
            <p className="muted" style={{ fontSize: 14 }}>
              Speakers aur Sessions ki poori details.
            </p>
          </div>
          <div className="box">
            💬 <b>Messages & Feedback</b>
            <p className="muted" style={{ fontSize: 14 }}>
              Organizer se baat karo, Feedback do.
            </p>
          </div>
          <div className="box">
            📊 <b>Admin Control</b>
            <p className="muted" style={{ fontSize: 14 }}>
              Admin sab Users, Expos aur Feedback manage karta hai.
            </p>
          </div>
          <div className="box">
            🔔 <b>Notifications</b>
            <p className="muted" style={{ fontSize: 14 }}>
              Har Approval aur Update ka Notification milega.
            </p>
          </div>
        </div>
        {/* FEATURED EXHIBITORS - DB SE */}
        <h2 style={{ marginTop: 36 }}>Featured Exhibitors</h2>
        <p className="muted">
          Top exhibitors jo hamare Expos me hissa le rahe hain.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))",
            gap: 16,
            marginTop: 14,
          }}
        >
          {exhibitors.map((x) => {
            const name = x.companyName || x.name || x.user?.name || "Exhibitor";
            return (
              <div key={x._id} className="box">
                <span className="badge">
                  {x.category || x.expo?.title || "Exhibitor"}
                </span>
                <h3 style={{ margin: "8px 0 4px" }}>{name}</h3>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
                  {x.description ? x.description.slice(0, 80) + "..." : ""}
                </p>
                <small className="muted">
                  By {x.user?.name || x.contactName || ""}
                </small>
              </div>
            );
          })}
          {exhibitors.length === 0 && (
            <>
              <div className="box">
                <span className="badge">Fashion</span>
                <h3>Fashion House</h3>
                <p className="muted">
                  Premium fashion & lifestyle products by Fashion House.
                </p>
              </div>
              <div className="box">
                <span className="badge">Technology</span>
                <h3>Tech Solutions</h3>
                <p className="muted">
                  AI, software & smart robots by Tech Solutions.
                </p>
              </div>
            </>
          )}
        </div>
        {/* TESTIMONIALS */}
        <h2 style={{ marginTop: 36 }}>What People Say</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
            gap: 16,
            marginTop: 14,
          }}
        >
          <div className="box">
            ⭐⭐⭐⭐⭐
            <p style={{ lineHeight: 1.6 }}>
              "EventSphere se maine apna pehla Expo bohat aasani se attend kiya.
              Booth aur Session booking bohat easy thi."
            </p>
            <b>- Attendee One</b>
            <br />
            <small className="muted">Attendee, Karachi</small>
          </div>
          <div className="box">
            ⭐⭐⭐⭐⭐
            <p style={{ lineHeight: 1.6 }}>
              "As an Exhibitor, mujhe apne products dikhane ka best platform
              mila. Applications ka process bohat smooth hai."
            </p>
            <b>- Fashion House</b>
            <br />
            <small className="muted">Exhibitor, Lahore</small>
          </div>
          <div className="box">
            ⭐⭐⭐⭐⭐
            <p style={{ lineHeight: 1.6 }}>
              "Organizer ke liye Expo create karna, Speakers add karna aur sab
              manage karna ab bohat aasan ho gaya hai."
            </p>
            <b>- Organizer</b>
            <br />
            <small className="muted">Organizer, Islamabad</small>
          </div>
        </div>
        {/* FAQ */}
        <h2 style={{ marginTop: 36 }}>Frequently Asked Questions</h2>
        <div className="box">
          <b>Q: Kya Attendee ko Register karna zaroori hai?</b>
          <p className="muted">
            A: Haan, Expo attend karne ke liye Register karna zaroori hai.
            Register ke baad aap Sessions bhi Book kar sakte ho.
          </p>
        </div>
        <div className="box" style={{ marginTop: 12 }}>
          <b>Q: 1 Expo me kitne Booth Reserve kar sakte hain?</b>
          <p className="muted">
            A: 1 Exhibitor, 1 Expo me sirf 1 Booth Reserve kar sakta hai.
          </p>
        </div>
        <div className="box" style={{ marginTop: 12 }}>
          <b>Q: Feedback kitni baar de sakte hain?</b>
          <p className="muted">
            A: 1 User, 1 Expo pe sirf 1 Feedback de sakta hai. Alag Expo pe alag
            Feedback de sakte ho.
          </p>
        </div>
        {/* CTA */}
        <div
          style={{
            background: "linear-gradient(120deg,#0f172a,#b45309)",
            color: "#fff",
            borderRadius: 18,
            padding: 32,
            textAlign: "center",
            marginTop: 36,
          }}
        >
          <h2 style={{ margin: 0 }}>Ready to Join Your Next Expo?</h2>
          <p style={{ color: "#e2e8f0", marginTop: 8 }}>
            Aaj hi Register karo aur apne pasandeeda Expo ka hissa bano.
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
              marginTop: 16,
              flexWrap: "wrap",
            }}
          >
            <Link to="/expos" className="btn">
              Explore Expos →
            </Link>
            <Link
              to="/register"
              className="btn-dark"
              style={{ background: "#fff", color: "#111" }}
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
