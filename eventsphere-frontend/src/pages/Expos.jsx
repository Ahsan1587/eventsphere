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
  const inp = {
    flex: 1,
    padding: "12px 13px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    fontSize: 14,
    background: "#f8fafc",
    outline: "none",
  };
  return (
    <div className="container section">
      <div
        style={{
          background: "linear-gradient(120deg,#0f172a,#b45309)",
          color: "#fff",
          borderRadius: 18,
          padding: 24,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 26, color: "#fff" }}>All Expos</h2>
        <p style={{ color: "#e2e8f0", margin: "6px 0 0", fontSize: 14 }}>
          Saare Expos dekho — Register karo, Session Book karo, Exhibitor se
          baat karo • Total: {expos.length}
        </p>
      </div>
      <div
        style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}
      >
        <input
          style={inp}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          style={{ ...inp, flex: "0 0 180px" }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <button
          className="btn-dark"
          onClick={load}
          style={{ padding: "12px 20px" }}
        >
          Search
        </button>
      </div>
      <div className="grid" style={{ marginTop: 16 }}>
        {expos.map((e) => (
          <div
            className="card"
            key={e._id}
            style={{
              overflow: "hidden",
              borderRadius: 16,
              border: "1px solid #eee",
            }}
          >
            <div style={{ position: "relative" }}>
              <img
                src={
                  e.bannerImage ||
                  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800"
                }
                alt=""
                style={{
                  width: "100%",
                  height: 170,
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <span
                className="pill"
                style={{
                  position: "absolute",
                  top: 10,
                  left: 10,
                  background: "#f59e0b",
                  color: "#111",
                }}
              >
                {e.category}
              </span>
              <span
                className="badge"
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  background: "#fff",
                  color: "#111",
                }}
              >
                {e.status}
              </span>
            </div>
            <div className="card-body">
              <h3 style={{ marginTop: 4, marginBottom: 6 }}>{e.title}</h3>
              <p className="muted" style={{ fontSize: 13 }}>
                📍 {e.location}
              </p>
              <p className="muted" style={{ fontSize: 13 }}>
                📅 {new Date(e.startDate).toLocaleDateString()} —{" "}
                {new Date(e.endDate).toLocaleDateString()}
              </p>
              <Link
                to={`/expos/${e._id}`}
                className="btn"
                style={{ display: "block", textAlign: "center", marginTop: 12 }}
              >
                View Expo →
              </Link>
            </div>
          </div>
        ))}
      </div>
      {expos.length === 0 && (
        <div
          style={{
            background: "#f8fafc",
            padding: 16,
            borderRadius: 12,
            marginTop: 16,
          }}
        >
          <b>No expos found.</b>
          <p className="muted" style={{ fontSize: 13, margin: "6px 0 0" }}>
            Search badal ke dobara try karo, ya Category khaali karke Search
            dabao.
          </p>
        </div>
      )}
    </div>
  );
}
