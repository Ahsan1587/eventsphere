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
    <div>
      <section className="page-hero">
        <div className="container">
          <h1>
            Exhibitor <span>Directory</span>
          </h1>
          <p>Hamare Expos mein hissa lene wale exhibitors aur unke products.</p>
        </div>
      </section>
      <section className="te-section">
        <div className="container">
          <div className="page-search">
            <input value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="te-btn small" onClick={load}>
              Search
            </button>
          </div>
          <div className="te-grid" style={{ marginTop: 26 }}>
            {list.map((x) => {
              const products = productsByExhibitor[x._id] || [];
              return (
                <div className="te-card" key={x._id}>
                  <div className="page-card-head">
                    <span className="page-tag static">
                      {x.industry || "General"}
                    </span>
                    <h3>{x.companyName}</h3>
                  </div>
                  <div className="te-card-body">
                    <p className="muted">{x.description?.slice(0, 140)}</p>
                    <p className="muted" style={{ marginTop: 8 }}>
                      Contact: {x.contactName} • {x.contactEmail}
                    </p>
                    {x.booth && (
                      <p className="muted">
                        Booth #{x.booth.boothNumber} • {x.booth.location}
                      </p>
                    )}
                    <div className="page-products">
                      <b>Products / Services ({products.length})</b>
                      {products.map((p) => (
                        <div key={p._id} className="page-product">
                          {p.image && <img src={p.image} alt="" />}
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
            <div className="page-empty">
              <b>No exhibitors found.</b>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
