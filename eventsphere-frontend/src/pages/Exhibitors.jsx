import { useEffect, useState } from "react";
import api from "../api/api";

export default function Exhibitors() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [productsByExhibitor, setProductsByExhibitor] = useState({});

  const load = async () => {
    const r = await api.get(`/exhibitors?search=${search}&limit=20`);
    const exhibitors = r.data.exhibitors || [];
    setList(exhibitors);

    // Har exhibitor ke products public API se lao
    const map = {};
    for (const x of exhibitors) {
      try {
        const exhibitorUserId = x.exhibitor?._id || x.exhibitor || x._id;
        const pr = await api.get(`/exhibitors/${exhibitorUserId}/products`);
        map[x._id] = pr.data.products || [];
      } catch {
        map[x._id] = [];
      }
    }
    setProductsByExhibitor(map);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container section">
      <h2>Exhibitor Directory</h2>
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <input
          style={{
            flex: 1,
            padding: 11,
            border: "1px solid #ddd",
            borderRadius: 8,
          }}
          placeholder="Search company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn-dark" onClick={load}>
          Search
        </button>
      </div>

      <div className="grid">
        {list.map((x) => {
          const products = productsByExhibitor[x._id] || [];
          return (
            <div className="card" key={x._id}>
              <div className="card-body">
                <span className="badge">{x.industry || "General"}</span>
                <h3 style={{ marginTop: 8 }}>{x.companyName}</h3>
                <p className="muted">{x.description?.slice(0, 140)}</p>
                <p className="muted">
                  Contact: {x.contactName} • {x.contactEmail}
                </p>
                {x.booth && (
                  <p className="muted">
                    Booth #{x.booth.boothNumber} • {x.booth.location}
                  </p>
                )}

                <div
                  style={{
                    marginTop: 12,
                    borderTop: "1px solid #eee",
                    paddingTop: 10,
                  }}
                >
                  <b>Products / Services ({products.length})</b>
                  {products.map((p) => (
                    <div
                      key={p._id}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: "10px 0",
                        borderBottom: "1px solid #f1f5f9",
                        alignItems: "center",
                      }}
                    >
                      {p.image && (
                        <img
                          src={p.image}
                          style={{
                            width: 70,
                            height: 55,
                            objectFit: "cover",
                            borderRadius: 8,
                          }}
                          alt=""
                        />
                      )}
                      <div>
                        <b>{p.name}</b> — {p.category} — {p.type} —{" "}
                        <b>Rs {p.price ?? "-"}</b>
                        <br />
                        <small className="muted">
                          {p.description?.slice(0, 100)}
                        </small>
                      </div>
                    </div>
                  ))}
                  {products.length === 0 && (
                    <p className="muted" style={{ marginTop: 6 }}>
                      No products yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {list.length === 0 && (
        <p className="muted" style={{ marginTop: 14 }}>
          No exhibitors found.
        </p>
      )}
    </div>
  );
}
