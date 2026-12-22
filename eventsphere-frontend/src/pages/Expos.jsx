import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
export default function Expos() {
  const [expos, setExpos] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const load = async () => {
    try {
      const r = await api.get(
        `/expos?search=${search}&category=${category}&limit=20`,
      );
      setExpos(r.data.expos || []);
    } catch {}
  };
  useEffect(() => {
    load();
  }, []);
  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <h1>
            All <span>Expos</span>
          </h1>
          <p>
            Saare Expos dekho — Register karo, Session Book karo, Exhibitor se
            baat karo • Total: {expos.length}
          </p>
        </div>
      </section>
      <section className="te-section">
        <div className="container">
          <div className="page-search">
            <input value={search} onChange={(e) => setSearch(e.target.value)} />
            <input
              className="page-search-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <button className="te-btn small" onClick={load}>
              Search
            </button>
          </div>
          <div className="te-grid" style={{ marginTop: 26 }}>
            {expos.map((e) => (
              <div key={e._id} className="te-card">
                <div className="te-card-img">
                  <img
                    src={
                      e.bannerImage ||
                      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800"
                    }
                    alt=""
                  />
                  <span className="page-tag left">{e.category}</span>
                  <span className="page-tag right">{e.status}</span>
                  <div className="te-card-name">
                    <h3>{e.title}</h3>
                    <p>{e.category}</p>
                  </div>
                </div>
                <div className="te-card-body">
                  <p className="muted">📍 {e.location}</p>
                  <p className="muted" style={{ marginTop: 4 }}>
                    📅 {new Date(e.startDate).toLocaleDateString()} —{" "}
                    {new Date(e.endDate).toLocaleDateString()}
                  </p>
                  <Link
                    to={`/expos/${e._id}`}
                    className="te-btn small"
                    style={{ display: "block", textAlign: "center" }}
                  >
                    View Expo →
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {expos.length === 0 && (
            <div className="page-empty">
              <b>No expos found.</b>
              <p className="muted">
                Search badal ke dobara try karo, ya Category khaali karke Search
                dabao.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
