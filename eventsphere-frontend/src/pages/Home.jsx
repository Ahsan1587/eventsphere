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
      <section className="te-hero">
        <div className="container te-hero-inner">
          <p className="te-hero-date">Karachi • Lahore • Pakistan</p>
          <h1>
            Discover Expos
            <br />
            <span>EventSphere</span>
          </h1>
          <p className="te-hero-text">
            Pakistan's complete expo & trade-show management platform. Expos
            dekho, Exhibitor bano, Booth book karo, Sessions attend karo — sab
            ek jagah.
          </p>
          <div className="te-hero-actions">
            <Link to="/expos" className="te-btn">
              Explore Expos
            </Link>
            <Link to="/register" className="te-btn-outline">
              Join as Exhibitor
            </Link>
          </div>
          <div className="te-stats">
            <div>
              <b>{expos.length}+</b>
              <small>Live Expos</small>
            </div>
            <div>
              <b>500+</b>
              <small>Visitors</small>
            </div>
            <div>
              <b>50+</b>
              <small>Exhibitors</small>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="te-about">
        <div className="container te-about-grid">
          <div>
            <h2>
              About The <span>Event</span>
            </h2>
            <p>
              EventSphere organizers, exhibitors aur attendees ko ek hi platform
              par lata hai. Organizer expo create karta hai, exhibitor
              application bhej kar booth book karta hai, aur attendee register
              karke sessions attend karta hai.
            </p>
            <p>
              Har approval, booking aur update ka notification milta hai, taake
              koi cheez miss na ho.
            </p>
          </div>
          <div>
            <h3>WHERE</h3>
            <p>Karachi & Lahore, Pakistan</p>
            <h3>WHEN</h3>
            <p>Upcoming Expos 2026 — 2027</p>
          </div>
        </div>
      </section>

      {/* UPCOMING EXPOS */}
      <section className="te-section">
        <div className="container">
          <div className="te-heading">
            <h2>
              Upcoming <span>Expos</span>
            </h2>
            <p>Published expos from organizers across industries.</p>
          </div>
          <div className="te-grid">
            {expos.map((e) => (
              <div key={e._id} className="te-card">
                <div className="te-card-img">
                  <img
                    src={
                      e.bannerImage ||
                      e.image ||
                      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80"
                    }
                    alt={e.title}
                  />
                  <div className="te-card-name">
                    <h3>{e.title}</h3>
                    <p>{e.category}</p>
                  </div>
                </div>
                <div className="te-card-body">
                  <p className="muted">
                    📍 {e.location}
                    <br />
                    📅{" "}
                    {e.startDate
                      ? new Date(e.startDate).toLocaleDateString()
                      : ""}{" "}
                    -{" "}
                    {e.endDate ? new Date(e.endDate).toLocaleDateString() : ""}
                  </p>
                  <p className="te-card-text">
                    {e.description ? e.description.slice(0, 90) + "..." : ""}
                  </p>
                  <Link to={`/expos/${e._id}`} className="te-btn small">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
            {expos.length === 0 && <p className="muted">No expos yet.</p>}
          </div>
          <div style={{ textAlign: "center", marginTop: 26 }}>
            <Link to="/expos" className="te-btn-outline dark">
              View All Expos
            </Link>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="te-section grey">
        <div className="container">
          <div className="te-heading">
            <h2>
              Browse by <span>Category</span>
            </h2>
            <p>Apni pasand ki category chuno.</p>
          </div>
          <div className="te-grid four">
            {cats.map((c) => (
              <Link key={c.n} to="/expos" className="te-cat">
                <div className="te-cat-icon">{c.e}</div>
                <h3>{c.n}</h3>
                <p className="muted">{c.d}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="te-section">
        <div className="container">
          <div className="te-heading">
            <h2>
              How EventSphere <span>Works</span>
            </h2>
          </div>
          <div className="te-grid four">
            <div className="te-step">
              <b>01</b>
              <h3>Explore Expos</h3>
              <p className="muted">
                Upcoming Expos dekho, Details parho, Date aur Location check
                karo.
              </p>
            </div>
            <div className="te-step">
              <b>02</b>
              <h3>Register / Apply</h3>
              <p className="muted">
                Attendee Expo me Register kare, Exhibitor Application bheje.
              </p>
            </div>
            <div className="te-step">
              <b>03</b>
              <h3>Book Booth & Session</h3>
              <p className="muted">
                Apni pasand ka Booth Reserve karo aur Sessions Book karo.
              </p>
            </div>
            <div className="te-step">
              <b>04</b>
              <h3>Attend & Connect</h3>
              <p className="muted">
                Expo attend karo, Exhibitors se milo, Feedback do.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="te-section grey">
        <div className="container">
          <div className="te-heading">
            <h2>
              Why Choose <span>EventSphere?</span>
            </h2>
          </div>
          <div className="te-grid">
            <div className="te-step">
              🎟 <b className="te-feature">Easy Registration</b>
              <p className="muted">1 click me Expo me Register ho jao.</p>
            </div>
            <div className="te-step">
              🏢 <b className="te-feature">Booth Booking</b>
              <p className="muted">
                Live Booth dekh ke apna Booth Reserve karo.
              </p>
            </div>
            <div className="te-step">
              🎤 <b className="te-feature">Sessions & Speakers</b>
              <p className="muted">Speakers aur Sessions ki poori details.</p>
            </div>
            <div className="te-step">
              💬 <b className="te-feature">Messages & Feedback</b>
              <p className="muted">Organizer se baat karo, Feedback do.</p>
            </div>
            <div className="te-step">
              📊 <b className="te-feature">Admin Control</b>
              <p className="muted">
                Admin sab Users, Expos aur Feedback manage karta hai.
              </p>
            </div>
            <div className="te-step">
              🔔 <b className="te-feature">Notifications</b>
              <p className="muted">
                Har Approval aur Update ka Notification milega.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED EXHIBITORS */}
      <section className="te-section">
        <div className="container">
          <div className="te-heading">
            <h2>
              Featured <span>Exhibitors</span>
            </h2>
            <p>Top exhibitors jo hamare Expos me hissa le rahe hain.</p>
          </div>
          <div className="te-grid">
            {exhibitors.map((x) => {
              const name =
                x.companyName || x.name || x.user?.name || "Exhibitor";
              return (
                <div key={x._id} className="te-step">
                  <span className="badge">
                    {x.category || x.expo?.title || "Exhibitor"}
                  </span>
                  <h3 style={{ marginTop: 10 }}>{name}</h3>
                  <p className="muted">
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
                <div className="te-step">
                  <span className="badge">Fashion</span>
                  <h3 style={{ marginTop: 10 }}>Fashion House</h3>
                  <p className="muted">
                    Premium fashion & lifestyle products by Fashion House.
                  </p>
                </div>
                <div className="te-step">
                  <span className="badge">Technology</span>
                  <h3 style={{ marginTop: 10 }}>Tech Solutions</h3>
                  <p className="muted">
                    AI, software & smart robots by Tech Solutions.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="te-section grey">
        <div className="container">
          <div className="te-heading">
            <h2>
              What People <span>Say</span>
            </h2>
          </div>
          <div className="te-grid">
            <div className="te-step">
              ⭐⭐⭐⭐⭐
              <p>
                "EventSphere se maine apna pehla Expo bohat aasani se attend
                kiya. Booth aur Session booking bohat easy thi."
              </p>
              <b>- Attendee One</b>
              <br />
              <small className="muted">Attendee, Karachi</small>
            </div>
            <div className="te-step">
              ⭐⭐⭐⭐⭐
              <p>
                "As an Exhibitor, mujhe apne products dikhane ka best platform
                mila. Applications ka process bohat smooth hai."
              </p>
              <b>- Fashion House</b>
              <br />
              <small className="muted">Exhibitor, Lahore</small>
            </div>
            <div className="te-step">
              ⭐⭐⭐⭐⭐
              <p>
                "Organizer ke liye Expo create karna, Speakers add karna aur sab
                manage karna ab bohat aasan ho gaya hai."
              </p>
              <b>- Organizer</b>
              <br />
              <small className="muted">Organizer, Islamabad</small>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="te-section">
        <div className="container">
          <div className="te-heading">
            <h2>
              Frequently Asked <span>Questions</span>
            </h2>
          </div>
          <div className="te-faq">
            <b>Q: Kya Attendee ko Register karna zaroori hai?</b>
            <p className="muted">
              A: Haan, Expo attend karne ke liye Register karna zaroori hai.
              Register ke baad aap Sessions bhi Book kar sakte ho.
            </p>
          </div>
          <div className="te-faq">
            <b>Q: 1 Expo me kitne Booth Reserve kar sakte hain?</b>
            <p className="muted">
              A: 1 Exhibitor, 1 Expo me sirf 1 Booth Reserve kar sakta hai.
            </p>
          </div>
          <div className="te-faq">
            <b>Q: Feedback kitni baar de sakte hain?</b>
            <p className="muted">
              A: 1 User, 1 Expo pe sirf 1 Feedback de sakta hai. Alag Expo pe
              alag Feedback de sakte ho.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="te-cta">
        <div className="container">
          <h2>Ready to Join Your Next Expo?</h2>
          <p>Aaj hi Register karo aur apne pasandeeda Expo ka hissa bano.</p>
          <div className="te-hero-actions">
            <Link to="/expos" className="te-btn">
              Explore Expos
            </Link>
            <Link to="/register" className="te-btn-outline">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
